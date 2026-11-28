/**
 * Camera rig do filme: Catmull-Rom centrípeta sobre as chaves da shot table (experience/shots.ts).
 * Reconstrói as trilhas quando a orientação muda (retrato tem enquadramentos próprios).
 */
import * as THREE from 'three';
import { keysFor, segmentAt, lensAt, isPortrait, roofYAt, ROOF } from '../experience/shots.ts';
import { cityClearance } from '../experience/territory-plan.ts';

export interface FilmPose { eye: THREE.Vector3; target: THREE.Vector3; lens: number }
export const createPose = (): FilmPose => ({ eye: new THREE.Vector3(), target: new THREE.Vector3(), lens: 35 });

export function createCameraRig() {
  let portrait: boolean | null = null;
  let eyeCurve: THREE.CatmullRomCurve3, targetCurve: THREE.CatmullRomCurve3, keys: ReturnType<typeof keysFor>;
  const build = (aspect: number) => {
    keys = keysFor(aspect);
    eyeCurve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.eye)), false, 'centripetal');
    targetCurve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.target)), false, 'centripetal');
    portrait = isPortrait(aspect);
  };
  return {
    /** Amostra a pose do filme em T para o aspecto atual. */
    sample(T: number, aspect: number, out: FilmPose, raw = false): FilmPose {
      if (portrait === null || portrait !== isPortrait(aspect)) build(aspect);
      const { u } = segmentAt(T, keys);
      eyeCurve.getPoint(u, out.eye); targetCurve.getPoint(u, out.target);
      // restrição física: a interpolação nunca leva o olho para dentro da cobertura/módulos
      if (!raw) {
        const ry = roofYAt(out.eye.x, out.eye.z); if (ry !== null && out.eye.y < ry + ROOF.clearance) out.eye.y = ry + ROOF.clearance;
        const cy = cityClearance(out.eye.x, out.eye.z); if (out.eye.y < cy) out.eye.y = cy; // nunca dentro de prédios
      }
      out.lens = lensAt(T, aspect);
      return out;
    },
  };
}
export type CameraRig = ReturnType<typeof createCameraRig>;
