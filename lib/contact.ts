const shop = "SHOP NO. 2";
const street = "Darshan Society, Opposite Mini Virpur Dham-Jalaram Mandir, Nr. Palanpur Canal Rd";
export const office = {
  streetAddress: `${shop}, ${street}`,
  addressLocality: "Surat",
  addressRegion: "Gujarat",
  postalCode: "395009",
  addressCountry: "IN",
};
export const officeAddress =
  `${shop}, MAHADEV TOUR AND TRAVELS, ${street}, ${office.addressLocality}, ${office.addressRegion} ${office.postalCode}`;
export const googleMapsProfile = "https://www.google.com/maps/place/MAHADEV+TOUR+AND+TRAVELS/@21.2094019,72.7773896,852m/data=!3m1!1e3!4m6!3m5!1s0x3be04d70f233be9f:0x9c6cca38321ca64b!8m2!3d21.2100477!4d72.7775711!16s%2Fg%2F11n48s133_";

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
