import * as THREE from 'three';
import { roofYAt, ROOF } from './shots.ts';
import { cityClearance, HOUSE } from './territory-plan.ts';

export interface FilmOrbitOffset { yaw: number; pitch: number }
export const wrapYaw = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export function dragOrbit(offset: FilmOrbitOffset, dx: number, dy: number, width: number, height: number): FilmOrbitOffset {
  return {yaw: wrapYaw(offset.yaw - dx * Math.PI * 2 / Math.max(240,width)),
    pitch: THREE.MathUtils.clamp(offset.pitch + dy * Math.PI / Math.max(240,height), -1.1, 1.1)};
}
/** Nothing decays while the visitor is stationary; only actual scroll advances this blend. */
export function resumeOrbit(offset: FilmOrbitOffset, previous: number, current: number, dragging: boolean): FilmOrbitOffset {
  if (dragging || previous === current) return offset;
  const k = Math.exp(-Math.abs(current-previous)*8);
  return {yaw: Math.abs(offset.yaw*k)<.001?0:offset.yaw*k, pitch: Math.abs(offset.pitch*k)<.001?0:offset.pitch*k};
}
export function applyFilmOrbit(eye: THREE.Vector3, target: THREE.Vector3, offset: FilmOrbitOffset, out: THREE.Vector3): THREE.Vector3 {
  if (!offset.yaw && !offset.pitch) return out.copy(eye);
  const sphere = new THREE.Spherical().setFromVector3(eye.clone().sub(target));
  sphere.theta += offset.yaw;
  sphere.phi = THREE.MathUtils.clamp(sphere.phi + offset.pitch,.15,Math.PI/2-.035);
  out.setFromSpherical(sphere).add(target);
  const roof = roofYAt(out.x,out.z);
  const mansion = Math.abs(out.x-HOUSE.x)<10 && Math.abs(out.z-HOUSE.z)<10 ? 11 : 0;
  out.y = Math.max(out.y,2,cityClearance(out.x,out.z),mansion,roof===null?0:roof+ROOF.clearance);
  return out;
}
