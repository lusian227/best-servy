
import { supabase } from '../lib/supabase';

const BUCKET = 'marketplace_images';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 8;

const ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
];

export async function uploadMarketplaceImages(
    files: File[],
): Promise<string[]> {
    if (files.length > MAX_IMAGES) {
        throw new Error(`You can upload a maximum of ${MAX_IMAGES} images.`);
    }

    if (files.length === 0) {
        return [];
    }

    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData.user) {
        throw new Error('Please sign in before uploading images.');
    }

    const userId = authData.user.id;

    // Validate every file before uploading any of them.
    for (const file of files) {
        if (!ALLOWED_TYPES.includes(file.type)) {
            throw new Error(
                `${file.name}: Only JPG, PNG and WebP images are allowed.`,
            );
        }

        if (file.size > MAX_FILE_SIZE) {
            throw new Error(
                `${file.name}: Image must be 5 MB or smaller.`,
            );
        }
    }

    const uploadedUrls: string[] = [];
    const uploadedPaths: string[] = [];

    try {
        for (const file of files) {
            const extension = file.type
                .split('/')[1]
                .replace('jpeg', 'jpg');

            const filePath = `${userId}/${crypto.randomUUID()}.${extension}`;

            const { error: uploadError } = await supabase.storage
                .from(BUCKET)
                .upload(filePath, file, {
                    cacheControl: '3600',
                    upsert: false,
                    contentType: file.type,
                });

            if (uploadError) {
                throw new Error(
                    `Image upload failed: ${uploadError.message}`,
                );
            }

            // Track successful uploads immediately.
            uploadedPaths.push(filePath);

            const { data } = supabase.storage
                .from(BUCKET)
                .getPublicUrl(filePath);

            uploadedUrls.push(data.publicUrl);
        }

        return uploadedUrls;

    } catch (error) {
        // Remove files already uploaded if a later upload fails.
        if (uploadedPaths.length > 0) {
            const { error: cleanupError } = await supabase.storage
                .from(BUCKET)
                .remove(uploadedPaths);

            if (cleanupError) {
                console.error(
                    'Marketplace image rollback failed:',
                    cleanupError,
                );
            }
        }

        throw error;
    }
}

export async function deleteMarketplaceImage(
    imageUrl: string,
): Promise<void> {
    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
        throw new Error('Please sign in before deleting images.');
    }

    const marker = `/${BUCKET}/`;
    const index = imageUrl.indexOf(marker);

    if (index === -1) {
        throw new Error('Invalid marketplace image URL.');
    }

    const filePath = decodeURIComponent(
        imageUrl.substring(index + marker.length).split('?')[0],
    );

    if (!filePath.startsWith(`${authData.user.id}/`)) {
        throw new Error('You can only delete your own marketplace images.');
    }

    const { error } = await supabase.storage
        .from(BUCKET)
        .remove([filePath]);

    if (error) {
        throw new Error(`Image deletion failed: ${error.message}`);
    }
}
