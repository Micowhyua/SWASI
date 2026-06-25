export const normalizePhone = (phone) => {
  if (!phone) return phone;
  let clean = phone.toString().replace(/\D/g, '');
  if (clean.startsWith('0')) clean = '62' + clean.slice(1);
  else if (clean.startsWith('8')) clean = '62' + clean;
  return clean;
};
 