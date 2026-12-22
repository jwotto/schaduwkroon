// Huid- en haarkleuren, en de vaste uiterlijken van Jan en Jaimy.
import { HEX } from '../../basis.js';

export const HUID = {
  jan: '#f2c3a4',
  jaimy: '#b77a5c',
  licht: '#f6d2b8',
  tint: '#d9a077',
  donker: '#8f5a3c',
  groen: '#8fbf6a',
  grijs: '#c9c4d4',
};
export const HAAR = {
  jan: '#8c6644',
  zwart: '#2b1d18',
  rood: '#c4562e',
  blond: '#e8c66a',
  grijs: '#b9b6c4',
  wit: '#f3f1ea',
  bruin: '#6b4a32',
};

export const JAN = { huid: HUID.jan, haar: HAAR.jan, haarStijl: 'buzz', snor: true, shirt: '#1f3570', broek: '#22222c' };
export const JAIMY = {
  huid: HUID.jaimy,
  haar: HAAR.zwart,
  haarStijl: 'knot',
  ogen: 'lach',
  baard: 'kort',
  baardKleur: HAAR.zwart,
  shirt: '#7a4fc4',
  broek: HEX.INK,
};
