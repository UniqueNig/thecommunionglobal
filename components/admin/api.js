// Talks to the Worker (worker/api.js), and gets passwords and photos ready to send.

export async function call(method, path, data) {
  let r;
  try {
    r = await fetch(`/api/admin/${path}`, { method, headers: { 'x-admin': '1', ...(data === undefined ? {} : { 'content-type': 'application/json' }) }, body: data === undefined ? undefined : JSON.stringify(data) });
  } catch {
    throw new Error("We couldn't reach the website. Check your connection and try again.");
  }
  return answer(r.status, await r.text());
}

function answer(status, text) {
  let d = null;
  try { d = JSON.parse(text); } catch { /* handled below */ }
  if (status < 300 && d) return d;
  throw Object.assign(new Error(d?.error || 'Something went wrong. Please try again.'), d || {});
}

/** The password itself never leaves this device, only this slow one-way mix of it. */
export async function makeProof(email, password) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: enc.encode(`thecommunionglobal.org admin:${email.trim().toLowerCase()}`) }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Makes a big photo smaller, so the website stays fast. */
async function shrink(file) {
  let img;
  try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error("This photo can't be opened. Please use a JPG, PNG or WebP."); }
  const scale = Math.min(1, 2000 / Math.max(img.width, img.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(img.width * scale)), height: Math.max(1, Math.round(img.height * scale)) });
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  const as = (type, q) => new Promise((ok) => canvas.toBlob(ok, type, q));
  let blob = await as('image/webp', 0.8);
  // Some iPhones can't make WebP and quietly give a huge PNG instead
  if (blob?.type !== 'image/webp') blob = await as('image/jpeg', 0.82);
  if (!blob) throw new Error("This photo can't be opened. Please try another.");
  return blob;
}

/** Uploads a photo or an MP3 and gives its address. `onProgress` gets 0 to 100. */
export async function upload(kind, file, onProgress = () => {}) {
  if (kind === 'audio') {
    if (!/\.mp3$/i.test(file.name)) throw new Error('Please choose an MP3 file.');
    if (file.size > 95e6) throw new Error('That audio is too big. The most is 95 MB. Save it as a smaller MP3 and try again.');
  }
  const data = kind === 'photo' ? await shrink(file) : file;
  const pass = await call('POST', 'media/pass', { ext: kind === 'audio' ? 'mp3' : data.type === 'image/webp' ? 'webp' : 'jpg' });
  // Straight to Cloudinary, with the one-time pass
  const form = new FormData();
  for (const [k, v] of Object.entries(pass.fields)) form.append(k, v);
  form.append('file', data);
  await new Promise((ok, no) => {
    const x = new XMLHttpRequest();
    x.open('POST', pass.to);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    x.onload = () => (x.status === 200 ? ok() : no(new Error(x.status === 420 || x.status === 429 ? 'Cloudinary is busy. Please try again in a minute.' : "Cloudinary didn't accept this file. Please check it and try again.")));
    x.onerror = () => no(new Error('The upload stopped. Check your connection and try again.'));
    x.send(form);
  });
  return (await call('POST', 'media', { id: pass.id, name: file.name })).url;
}
