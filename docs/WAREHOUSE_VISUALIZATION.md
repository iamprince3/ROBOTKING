# Warehouse visualization

The renderer reads the lanes record in [warehouse-v1.json](../scenarios/warehouse-v1.json). This 7 × 5 case uses a 1 m pitch. After centring, grid (column,row) appears at scene (column−3, deck height, row−14). The horizontal runs of blocked cells in rows 1 and 3 support shelving. Positions of packages are determined by column and level. Repeated beams, cartons, labels, chargers, floor tiles, arrows and structural members share instanced boxes grouped by material.

Three original mobile platforms carry dark rolling bases, metal shells, top identification marks and sensor accents. R1 uses amber. The loading markers occupy terminal cells. Teal charger props stand beyond the working grid. Floor arrows and the overhead view illustrate direction.

At global p from .616 to .696 the carrier x coordinate interpolates from assigned start to goal using smoothstep. The camera approaches R1, tracks alongside the shelf, withdraws and looks down at the grid. The three tracks stay on their assigned rows. This is an authored demonstration. It does not invoke A0, A1, A2, reservation tables, simulated charging, conflict resolution or energy calculations.

The research room shows a separate illustrative grid diagram and the zero-pose reference. Its per-step energy annotation assumes one second and the synthetic coefficients in the existing protocol. No experimental data are displayed.
