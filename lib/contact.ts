export const officeAddress =
  "SHOP NO. 2, MAHADEV TOUR AND TRAVELS, Darshan Society, Opposite Mini Virpur Dham-Jalaram Mandir, Nr. Palanpur Canal Rd, Surat, Gujarat 395009";

function phone(number: string, name?: string) {
  const formatted = `+91 ${number.slice(0, 5)} ${number.slice(5)}`;
  return {
    label: name ? `${formatted} - ${name}` : formatted,
    href: `tel:+91${number}`,
    whatsapp: `https://wa.me/91${number}`,
  };
}
export const primary = phone("9998653276", "Ajay Patel");
export const secondary = phone("7802062340");
export const whatsapp = primary.whatsapp;
