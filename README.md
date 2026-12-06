# Rubik's Cube solver

An original, deterministic JavaScript implementation of Herbert Kociemba's two-phase algorithm. Node 22 runs the root `main.ts` directly; there are no dependencies or downloaded tables.

Phase one solves corner twist, edge flip, and middle-slice membership using paired breadth-first pruning tables. Phase two solves corner, U/D edge, and middle-slice permutations with its ten allowed moves and two more paired pruning tables. Both phases use IDA* with fixed move order, same-face elimination, and canonical ordering of opposite faces. Tables are generated once at startup using typed arrays. Search uses recursive-call budgets, without clocks or randomness.

Each cube receives an initial solution of at most 22 moves, followed by up to three attempts to shorten it, each limited to 12,000,000 search nodes. Every solution is checked against its input before writing.

Run the practice set locally:

```sh
MAKEFUN_INPUT_DIR=/home/hatch/workspace/makefun/kits/rubiks-cube-solver-01-run-20261206-kit/rubiks-cube-solver-01-run-20261206-kit/practice/input MAKEFUN_OUTPUT_DIR=/tmp/rc-out-20261206 node main.ts
```

Inputs default to `/input`; outputs default to `/output`. Instances `i001` through `i010` are processed in sorted order, with moves written to each instance's `solution.txt`.

The move tables were verified against independently derived 3D facelet rotations. This corrected the supplied L/B edge cycles and the swapped DF/DB and BL/BR facelet indices to match standard Kociemba facelet order.

## Practice results

| Metric | Verified result |
| --- | --- |
| Practice score | 644,244 |
| Answered | 10/10 |
| Status | Passed |
| House baseline two-phase 1.0.0 (same practice set) | 585,405 |
| Score improvement over baseline | +58,839 |

| Instance | Solution length | Par |
| --- | ---: | ---: |
| i001 | 21 | 16 |
| i002 | 20 | 14 |
| i003 | 20 | 15 |
| i004 | 21 | 14 |
| i005 | 19 | 16 |
| i006 | 20 | 14 |
| i007 | 21 | 16 |
| i008 | 19 | 15 |
| i009 | 20 | 15 |
| i010 | 21 | 15 |

Three consecutive full practice runs produced byte-identical `solution.txt` files for all 10 cubes. Wall time was 13.9–20.6 s on this VM, well inside the 60 s budget.
