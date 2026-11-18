// A master head and its registered expression cels share one drawing space.
const finite = Number.isFinite;

function rectangle(value, width, height, label) {
  if (!Array.isArray(value) || value.length !== 4 || !value.every(Number.isSafeInteger))
    throw Error(label + ' needs an integer [x, y, width, height]');
  const [x, y, w, h] = value;
  if (x < 0 || y < 0 || w <= 0 || h <= 0 || x+w > width || y+h > height)
    throw Error(label + ' is outside its artwork');
  return value;
}

function imageAsset(assets, file) {
  const image = assets.get(file);
  if (!image || !Number.isSafeInteger(image.width) || !Number.isSafeInteger(image.height))
    throw Error('Missing declared face artwork: ' + file);
  return image;
}

export function prepareFaceModels(definitions = [], assets) {
  const models = new Map();
  for (const def of definitions) {
    if (typeof def.id !== 'string' || !def.id || models.has(def.id)) throw Error('Face models need unique IDs');
    const image = imageAsset(assets, def.file);
    const crop = rectangle(def.crop ?? [0,0,image.width,image.height], image.width, image.height, def.id);
    const pivot = def.pivot;
    if (!Array.isArray(pivot) || pivot.length !== 2 || !pivot.every(finite) ||
        pivot[0]<0 || pivot[0]>crop[2] || pivot[1]<0 || pivot[1]>crop[3])
      throw Error(def.id + ' needs a neck pivot inside the cropped master, in pixels');
    const expressions = new Map();
    for (const [name, cel] of Object.entries(def.expressions ?? {})) {
      const overlay = imageAsset(assets, cel.file);
      if (name==='neutral' || overlay.width!==image.width || overlay.height!==image.height)
        throw Error(def.id + '/' + name + ' needs a registered expression on the master canvas');
      if (!Array.isArray(cel.windows) || cel.windows.length===0)
        throw Error(def.id + '/' + name + ' needs at least one feature window');
      const windows = cel.windows.map(r => rectangle(r, crop[2], crop[3], def.id + '/' + name));
      expressions.set(name, {image:overlay, windows});
    }
    models.set(def.id, {image, crop, pivot, expressions});
  }
  return models;
}

export function checkFacePose(model, pose) {
  if (!model) throw Error('Unknown face model: ' + pose.model);
  const width = pose.width ?? model.crop[2];
  if (!finite(width) || width<=0 || ('height' in pose && pose.height!==undefined) ||
      ('scaleX' in pose) || ('scaleY' in pose) || ('skew' in pose))
    throw Error('Place the face by width and preserve the master aspect ratio');
  if (pose.expression && pose.expression!=='neutral' && !model.expressions.has(pose.expression))
    throw Error('Unknown expression for this face: ' + pose.expression);
  if (pose.flip!==undefined && typeof pose.flip!=='boolean') throw Error('Face flip must be boolean');
  for (const v of [pose.x??0,pose.y??0,pose.rotation??0]) if (!finite(v)) throw Error('Invalid face placement');
}

export function drawFaceModel(ctx, model, pose = {}) {
  checkFacePose(model, pose);
  // A rigid local transform still warps the head if an ancestor stretched the body.
  const {a,b,c,d} = ctx.getTransform();
  const sx = Math.hypot(a,b), sy = Math.hypot(c,d), tolerance = 2e-5;
  if (![sx,sy].every(finite) || sx===0 || sy===0 ||
      Math.abs(sx-sy)>Math.max(sx,sy)*tolerance || Math.abs(a*c+b*d)>sx*sy*tolerance)
    throw Error('Face parent has shear or unequal scales; draw the head from the neck position outside the body deformation');
  const {image,crop,pivot,expressions} = model;
  const [cx,cy,w,h] = crop;
  const scale = (pose.width ?? w)/w;
  ctx.save();
  try {
    ctx.translate(pose.x??0,pose.y??0);
    ctx.rotate(pose.rotation??0);
    ctx.scale(pose.flip ? -scale : scale,scale);
    ctx.translate(-pivot[0],-pivot[1]);
    ctx.drawImage(image,cx,cy,w,h,0,0,w,h);
    const cel = expressions.get(pose.expression);
    if (cel) for (const [x,y,pw,ph] of cel.windows)
      ctx.drawImage(cel.image,cx+x,cy+y,pw,ph,x,y,pw,ph);
    const m=ctx.getTransform();
    return [m.a,m.b,m.c,m.d,m.e,m.f];
  } finally { ctx.restore(); }
}

export function checkFaceLayers(layers, models) {
  for (const layer of layers ?? []) {
    if (layer.type==='face') checkFacePose(models.get(layer.model),layer);
    if (layer.type==='group') checkFaceLayers(layer.layers,models);
  }
}
