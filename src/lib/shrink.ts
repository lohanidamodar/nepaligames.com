/**
 * Makes a picture smaller in the browser, so several fit in one upload.
 * The server checks and shrinks it again.
 */
export async function shrink(file: File, side = 1920): Promise<File> {
	const image = await createImageBitmap(file);
	const scale = Math.min(1, side / Math.max(image.width, image.height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(image.width * scale);
	canvas.height = Math.round(image.height * scale);
	const draw = canvas.getContext('2d')!;
	// JPEG has no see-through parts; without this they turn black.
	draw.fillStyle = '#fff';
	draw.fillRect(0, 0, canvas.width, canvas.height);
	draw.drawImage(image, 0, 0, canvas.width, canvas.height);
	image.close();
	const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.88));
	const usual = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
	if (!blob || (usual && blob.size >= file.size)) return file;
	return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}
