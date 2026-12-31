export const formatPhone = (mobile) => {
  if (!mobile) return "-";
  const digits = String(mobile).replace(/\D/g, "");
  if (!digits) return "-";
  return `+91 ${digits}`;
};