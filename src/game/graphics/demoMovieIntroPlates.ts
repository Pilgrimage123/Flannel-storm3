import act1BroadsheetUrl from "../../assets/images/intro/act1_broadsheet.jpg";
import act1CabinUrl from "../../assets/images/intro/act1_cabin.jpg";
import act1EkonomikaUrl from "../../assets/images/intro/act1_ekonomika.jpg";
import act1PavelCamUrl from "../../assets/images/intro/act1_pavel_cam.jpg";

export interface DemoMovieIntroPlates {
  cabin: HTMLImageElement | null;
  pavelCam: HTMLImageElement | null;
  broadsheet: HTMLImageElement | null;
  ekonomika: HTMLImageElement | null;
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
    broadsheet: loadPlate(act1BroadsheetUrl),
    ekonomika: loadPlate(act1EkonomikaUrl),
  };
}

export function isPlateReady(img: HTMLImageElement | null): img is HTMLImageElement {
  return img !== null && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
}
