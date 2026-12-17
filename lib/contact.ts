function phone(number: string) {
  return {
    label: `+91 ${number.slice(0, 5)} ${number.slice(5)}`,
    href: `tel:+91${number}`,
    whatsapp: `https://wa.me/91${number}`,
  };
}
export const primary = phone("9998653276");
export const secondary = phone("7802062340");
export const whatsapp = secondary.whatsapp;
