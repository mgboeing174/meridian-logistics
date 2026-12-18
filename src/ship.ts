import { Object3D } from "three";
import type { Mount } from "./assets";
import { freight, Kit, mobile } from "./parts";
export function vessel(parent: Object3D, mount: Mount) {
  const hull = mount(parent, "ship"),
    deck = new Kit();
  const finishes = [
    "#dfdbcd",
    "#748b9a",
    "#1d354a",
    "#954836",
    "#a6b1af",
    "#3b6566",
    "#c79657",
    "#546575",
  ];
  for (let i = -2; i <= 3; i++)
    for (let row = -2; row <= 2; row++) {
      const count =
        i === 0
          ? row === 0
            ? 2
            : row > 0
              ? 1
              : 2
          : 2 + Number(i !== 3 && (i * 7 + row) % 3 !== 0);
      for (let j = 0; j < count; j++) {
        const c =
          finishes[Math.abs(57 * i + row * 11 + j * 5) % finishes.length];
        const x = i * 12.45,
          y = 4 + j * 2.6,
          z = row * 2.55;
        if (
          !mobile &&
          (Math.abs(row) === 2 || row === 0 || i === -2 || i === 3)
        )
          freight(deck, x, y, z, c);
        else {
          deck.box(c, x, y + 1.3, z, 12, 2.6, 2.44);
          deck.box("#334653", x, y + 0.05, z, 12, 0.1, 2.46);
        }
      }
    }
  deck.finish(hull);
  return hull;
}
