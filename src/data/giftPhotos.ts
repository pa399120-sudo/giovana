import gift01Img from '../assets/images/gifts/gift_01.jpg';
import gift02Img from '../assets/images/gifts/gift_02.jpg';
import gift03Img from '../assets/images/gifts/gift_03.jpg';
import gift04Img from '../assets/images/gifts/gift_04.jpg';
import gift05Img from '../assets/images/gifts/gift_05.jpg';
import gift06Img from '../assets/images/gifts/gift_06.jpg';
import gift07Img from '../assets/images/gifts/gift_07.jpg';
import gift08Img from '../assets/images/gifts/gift_08.jpg';
import gift09Img from '../assets/images/gifts/gift_09.jpg';
import gift10Img from '../assets/images/gifts/gift_10.jpg';
import gift11Img from '../assets/images/gifts/gift_11.jpg';
import gift12Img from '../assets/images/gifts/gift_12.jpg';
import gift13Img from '../assets/images/gifts/gift_13.jpg';
import gift14Img from '../assets/images/gifts/gift_14.jpg';
import gift15Img from '../assets/images/gifts/gift_15.jpg';
import gift16Img from '../assets/images/gifts/gift_16.jpg';
import gift17Img from '../assets/images/gifts/gift_17.jpg';
import gift18Img from '../assets/images/gifts/gift_18.jpg';
import gift19Img from '../assets/images/gifts/gift_19.jpg';
import gift20Img from '../assets/images/gifts/gift_20.jpg';
import gift21Img from '../assets/images/gifts/gift_21.jpg';
import gift22Img from '../assets/images/gifts/gift_22.jpg';
import gift23Img from '../assets/images/gifts/gift_23.jpg';
import gift24Img from '../assets/images/gifts/gift_24.jpg';
import gift25Img from '../assets/images/gifts/gift_25.jpg';
import gift26Img from '../assets/images/gifts/gift_26.jpg';
import gift27Img from '../assets/images/gifts/gift_27.jpg';
import gift28Img from '../assets/images/gifts/gift_28.jpg';
import gift29Img from '../assets/images/gifts/gift_29.jpg';
import gift30Img from '../assets/images/gifts/gift_30.jpg';
import gift31Img from '../assets/images/gifts/gift_31.jpg';
import gift32Img from '../assets/images/gifts/gift_32.jpg';
import gift33Img from '../assets/images/gifts/gift_33.jpg';
import gift34Img from '../assets/images/gifts/gift_34.jpg';
import gift35Img from '../assets/images/gifts/gift_35.jpg';
import gift36Img from '../assets/images/gifts/gift_36.jpg';
import gift37Img from '../assets/images/gifts/gift_37.jpg';
import gift38Img from '../assets/images/gifts/gift_38.jpg';
import gift39Img from '../assets/images/gifts/gift_39.jpg';
import giftCustomImg from '../assets/images/gifts/gift_custom.jpg';

export const GIFT_PHOTO_MAP: Record<string, string> = {
  'photo:gift_01': gift01Img,
  'photo:gift_02': gift02Img,
  'photo:gift_03': gift03Img,
  'photo:gift_04': gift04Img,
  'photo:gift_05': gift05Img,
  'photo:gift_06': gift06Img,
  'photo:gift_07': gift07Img,
  'photo:gift_08': gift08Img,
  'photo:gift_09': gift09Img,
  'photo:gift_10': gift10Img,
  'photo:gift_11': gift11Img,
  'photo:gift_12': gift12Img,
  'photo:gift_13': gift13Img,
  'photo:gift_14': gift14Img,
  'photo:gift_15': gift15Img,
  'photo:gift_16': gift16Img,
  'photo:gift_17': gift17Img,
  'photo:gift_18': gift18Img,
  'photo:gift_19': gift19Img,
  'photo:gift_20': gift20Img,
  'photo:gift_21': gift21Img,
  'photo:gift_22': gift22Img,
  'photo:gift_23': gift23Img,
  'photo:gift_24': gift24Img,
  'photo:gift_25': gift25Img,
  'photo:gift_26': gift26Img,
  'photo:gift_27': gift27Img,
  'photo:gift_28': gift28Img,
  'photo:gift_29': gift29Img,
  'photo:gift_30': gift30Img,
  'photo:gift_31': gift31Img,
  'photo:gift_32': gift32Img,
  'photo:gift_33': gift33Img,
  'photo:gift_34': gift34Img,
  'photo:gift_35': gift35Img,
  'photo:gift_36': gift36Img,
  'photo:gift_37': gift37Img,
  'photo:gift_38': gift38Img,
  'photo:gift_39': gift39Img,
  'photo:gift_custom': giftCustomImg,
  // Legacy preset keys mapped safely so older/manual entries still render a real photo
  'photo:glassware': gift04Img,
  'photo:tableware': gift17Img,
  'photo:appliances': gift10Img,
  'photo:linens': gift18Img,
  'photo:living': gift37Img,
  'photo:major': gift39Img,
  'svg:toast': gift04Img,
  'svg:dinner': gift17Img,
  'svg:coffee': gift10Img,
  'svg:suite': gift18Img,
  'svg:home': gift37Img,
  'svg:honeymoon': giftCustomImg,
};

export function resolveGiftPhoto(
  imageUrl: string | undefined,
  title: string,
  category: string
): string {
  if (imageUrl && GIFT_PHOTO_MAP[imageUrl]) {
    return GIFT_PHOTO_MAP[imageUrl];
  }

  const normalized = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (normalized.includes('copo')) return gift01Img;
  if (normalized.includes('utensilio')) return gift02Img;
  if (normalized.includes('pote')) return gift03Img;
  if (normalized.includes('taca')) return gift04Img;
  if (normalized.includes('toalha')) return gift05Img;
  if (normalized.includes('faqueiro')) return gift06Img;
  if (normalized.includes('sanduicheira')) return gift07Img;
  if (normalized.includes('lencol') || normalized.includes('lencois')) return gift08Img;
  if (normalized.includes('ferro')) return gift09Img;
  if (normalized.includes('cafeteira')) return gift10Img;
  if (normalized.includes('liquidificador')) return gift11Img;
  if (normalized.includes('batedeira')) return gift12Img;
  if (normalized.includes('travessa')) return gift13Img;
  if (normalized.includes('assadeira')) return gift14Img;
  if (normalized.includes('ventilador')) return gift15Img;
  if (normalized.includes('sobremesa')) return gift16Img;
  if (normalized.includes('aparelho de jantar')) return gift17Img;
  if (normalized.includes('cama e banho')) return gift18Img;
  if (normalized.includes('panelas antiaderentes')) return gift19Img;
  if (normalized.includes('robo aspirador')) return gift31Img;
  if (normalized.includes('aspirador')) return gift20Img;
  if (normalized.includes('edredom')) return gift21Img;
  if (normalized.includes('pressao')) return gift22Img;
  if (normalized.includes('churrasqueira')) return gift23Img;
  if (normalized.includes('air fryer') || normalized.includes('fritadeira')) return gift24Img;
  if (normalized.includes('cortina')) return gift25Img;
  if (normalized.includes('purificador')) return gift26Img;
  if (normalized.includes('forno')) return gift27Img;
  if (normalized.includes('cooktop')) return gift28Img;
  if (normalized.includes('panelas de inox')) return gift29Img;
  if (normalized.includes('micro-ondas')) return gift30Img;
  if (normalized.includes('rack')) return gift32Img;
  if (normalized.includes('fogao')) return gift33Img;
  if (normalized.includes('armario')) return gift34Img;
  if (normalized.includes('televisao')) return gift35Img;
  if (normalized.includes('mesa de jantar')) return gift36Img;
  if (normalized.includes('sofa')) return gift37Img;
  if (normalized.includes('maquina de lavar')) return gift38Img;
  if (normalized.includes('geladeira')) return gift39Img;

  if (category === 'honeymoon') return giftCustomImg;
  return giftCustomImg;
}
