/* أمثلة على أبرز المستشفيات. الصور اختيارية: ضع الصورة في images/hospitals/<id>.jpg
   لإضافة مستشفى: أضف سطرًا { id, n, g (id المحافظة), t: 'gov' | 'private', note } */
const HOSPITALS = [
  { id: 'royal', n: 'المستشفى السلطاني', g: 'muscat', t: 'gov', note: 'أكبر مستشفى مرجعي في السلطنة' },
  { id: 'khoula', n: 'مستشفى خولة', g: 'muscat', t: 'gov', note: 'متخصص في الجراحة والطوارئ والعظام' },
  { id: 'squh', n: 'مستشفى جامعة السلطان قابوس', g: 'muscat', t: 'gov', note: 'مستشفى جامعي تعليمي' },
  { id: 'nahdha', n: 'مستشفى النهضة', g: 'muscat', t: 'gov', note: '' },
  { id: 'rop', n: 'مستشفى شرطة عُمان السلطانية', g: 'muscat', t: 'gov', note: '' },
  { id: 'muscat-private', n: 'مستشفى مسقط الخاص', g: 'muscat', t: 'private', note: '' },
  { id: 'badr-samaa', n: 'مستشفى بدر السماء', g: 'muscat', t: 'private', note: '' },
  { id: 'sqh-salalah', n: 'مستشفى السلطان قابوس بصلالة', g: 'dhofar', t: 'gov', note: 'المستشفى المرجعي في ظفار' },
  { id: 'khasab', n: 'مستشفى خصب', g: 'musandam', t: 'gov', note: '' },
  { id: 'buraimi', n: 'مستشفى البريمي', g: 'buraimi', t: 'gov', note: '' },
  { id: 'nizwa', n: 'مستشفى نزوى', g: 'dakhiliyah', t: 'gov', note: 'المستشفى المرجعي في الداخلية' },
  { id: 'bahla', n: 'مستشفى بهلا', g: 'dakhiliyah', t: 'gov', note: '' },
  { id: 'sohar', n: 'مستشفى صحار', g: 'north-batinah', t: 'gov', note: '' },
  { id: 'suwaiq', n: 'مستشفى السويق', g: 'north-batinah', t: 'gov', note: '' },
  { id: 'rustaq', n: 'مستشفى الرستاق', g: 'south-batinah', t: 'gov', note: '' },
  { id: 'barka', n: 'مستشفى بركاء', g: 'south-batinah', t: 'gov', note: '' },
  { id: 'ibra', n: 'مستشفى إبراء', g: 'north-sharqiyah', t: 'gov', note: '' },
  { id: 'sur', n: 'مستشفى صور', g: 'south-sharqiyah', t: 'gov', note: '' },
  { id: 'ibri', n: 'مستشفى عبري', g: 'dhahirah', t: 'gov', note: '' },
  { id: 'haima', n: 'مستشفى هيماء', g: 'wusta', t: 'gov', note: '' },
  { id: 'duqm', n: 'مستشفى الدقم', g: 'wusta', t: 'gov', note: '' }
];
