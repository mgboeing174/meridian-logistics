# Meridian film review

[Earlier interface and camera sheet](baseline.jpg) · [Technical measurements](performance.json) · [Blender proof](studio.jpg)

These are captures from Chrome at normalized scroll positions. The visible brand and all industrial imagery belong to this project. The interface images under public/editorial are rendered without text overlays using tests/stills.mjs.

## Storyboard

| Action | Direction | Captures |
| --- | --- | --- |
| Pickup | Start inside the loading hall. Cut to the corner lock as the opening lines leave. Rise with the lift to bring the waiting tractor into view. | [Opening](origin.jpg) · [Engage](engage.jpg) · [Lift](lift.jpg) · [Loaded](loaded.jpg) · [Transition](transition.jpg) · [First mile](firstmile.jpg) |
| First mile | Accelerate alongside the cab, descend to the wheels and drop behind it as the overpass goes by. | [Highway](road.jpg) |
| Export | Pull up along the quay, then follow the lifting frame out across the deck. | [Quay](quay.jpg) · [Transfer](export.jpg) |
| Ocean | Leave the loading berth in view. As it recedes, lower the lens toward the bow wave, then look back down across the cargo bays. | [Departure](departure.jpg) · [Crossing](sea.jpg) · [Waterline](waterline.jpg) |
| Import | Pass the terminal supports on approach. Track the receiving crane down to the shuttle, then follow the second spreader onto the railway. | [Arrival](arrival.jpg) · [Discharge](import.jpg) · [Wagon](wagon.jpg) |
| Inland | Travel at locomotive height before rising to reveal the curve and river valley. | [Rail](rail.jpg) · [Bridge](bridge.jpg) |
| Delivery | Move alongside the final hoist. Echo the opening angle at touchdown. Pull back while the hoist clears and the closing statement appears. | [Unload](unloading.jpg) · [Closing frame](delivery.jpg) |

## Editorial pages

| Page | Desktop | Portrait |
| --- | --- | --- |
| Meridian | [Company](company.jpg) | [Company](mobile-company.jpg) |
| Our Network | [Services](network.jpg) | [Services](mobile-network.jpg) |
| Let’s Talk | [Contact](contact.jpg) | [Contact](mobile-contact.jpg) |
| Start a Shipment | [Shipment](quote.jpg) | [Shipment](mobile-quote.jpg) |

## Portrait framing

[Origin](mobile-origin.jpg) · [Crossing](mobile-ocean.jpg) · [Valley](mobile-rail.jpg) · [Delivery](mobile-delivery.jpg)

[Portrait opening](mobile-origin.jpg) · [Lock](mobile-locks.jpg) · [Lift](mobile-lift.jpg) · [Release](mobile-loaded.jpg)

## Accessible views

The fallback pairs descriptions with local renders of the corresponding actions. [Ship discharge](fallback-discharge.jpg) · [Shuttle transfer](fallback-shuttle.jpg) · [Wagon loading](fallback-wagon.jpg)

Reduced motion holds a seated view before the final wide composition. [Touchdown](reduced-touchdown.jpg) · [Delivery](reduced-delivery.jpg)

## Reproduction

Serve the production build on port 4173, set the SITE_URL environment variable to the local preview address, then run `npm run review`. The script saves 23 desktop frames, eleven portrait frames and five accessibility views. It measures WebGL draw activity over 96 scheduled animation frames for each passage, including shadow submissions. The rate records intervals with WebGL work per second. The renderer can queue GPU work and those samples do not establish sustained display or phone frame rates.