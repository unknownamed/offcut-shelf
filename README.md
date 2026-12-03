# Offcut Shelf

A browser-based reuse planner for rectangular card, foam-board or similar flat stock. Enter saved rectangles, requested parts, standard new-sheet dimensions and a cutting gap. The planner opens fresh sheets only when none of the remaining reusable spaces fits the current part. Shapes, materials and thicknesses must be compatible. The example is fictional.

## What the comparison measures

The same largest-first rectangular packing algorithm runs twice, with and without the saved offcuts. It prefers a tight-fitting reusable rectangle, checks optional 90-degree rotation and partitions leftover space with guillotine splits. Each diagram shows numbered parts. The exported JSON includes coordinates and dimensions in millimetres, outstanding pieces and the baseline. The solver is heuristic and does not guarantee an optimal packing. Inspect grain, defects and clearance before fabrication.

The page reports the area of parts placed on existing material and modelled new sheets avoided only where the unplaced counts match. It does not convert these figures into a landfill or carbon claim. To test actual impact, workshops could record the new sheets opened and the mass of discarded stock per fulfilled order before and after adopting the planner.

## Running it

Serve the directory over HTTP, or open the published GitHub Pages demo. No account, backend, telemetry or external library is required. OpenAI Codex developed the original implementation, examples, visual design and demo preparation for Daegyeom Hwang’s independent Arbiter Hacks entry.
