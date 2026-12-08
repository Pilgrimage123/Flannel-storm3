import act1BroadsheetUrl from "../../assets/images/intro/act1_broadsheet.jpg";
import act1CabinUrl from "../../assets/images/intro/act1_cabin.jpg";
import act1EkonomikaUrl from "../../assets/images/intro/act1_ekonomika.jpg";
import act1GastroUrl from "../../assets/images/intro/act1_gastro.jpg";
import act1KulturaUrl from "../../assets/images/intro/act1_kultura.jpg";
import act1MartinaUrl from "../../assets/images/intro/act1_martina.jpg";
import act1PavelCamUrl from "../../assets/images/intro/act1_pavel_cam.jpg";
import act1PavelCamRageUrl from "../../assets/images/intro/act1_pavel_cam_rage.jpg";
import act1TomasUrl from "../../assets/images/intro/act1_tomas.jpg";

export interface DemoMovieIntroPlates {
  cabin: HTMLImageElement | null;
  pavelCam: HTMLImageElement | null;
  pavelCamRage: HTMLImageElement | null;
  broadsheet: HTMLImageElement | null;
  ekonomika: HTMLImageElement | null;
  martina: HTMLImageElement | null;
  tomas: HTMLImageElement | null;
  gastro: HTMLImageElement | null;
  kultura: HTMLImageElement | null;
}

function loadPlate(src: string): HTMLImageElement | null {
  if (typeof Image === "undefined") return null;
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img;
}

export function createDemoMovieIntroPlates(): DemoMovieIntroPlates {
  return {
    cabin: loadPlate(act1CabinUrl),
    pavelCam: loadPlate(act1PavelCamUrl),
    pavelCamRage: loadPlate(act1PavelCamRageUrl),
    broadsheet: loadPlate(act1BroadsheetUrl),
    ekonomika: loadPlate(act1EkonomikaUrl),
    martina: loadPlate(act1MartinaUrl),
    tomas: loadPlate(act1TomasUrl),
    gastro: loadPlate(act1GastroUrl),
    kultura: loadPlate(act1KulturaUrl),
  };
}

export function isPlateReady(img: HTMLImageElement | null): img is HTMLImageElement {
  return img !== null && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
}
