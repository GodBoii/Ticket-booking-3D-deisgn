# Seatly

A local 3D reservation sandbox for flights, rail, buses, ferries, football, basketball, concerts and cinema. The interface runs in React and Three.js with a Node 24 server and SQLite persistence.

## Run locally

Use Node 24. From the project folder run `npm ci`, `npm run build`, then `npm start`. Open [Seatly](http://127.0.0.1:4826). For development use `npm run dev` instead of starting the production server. Set PORT to use another port.

Reservations use example schedules, routes, prices and seating plans. No provider inventory, real charges or travel authorizations are involved. Mumbai Local numbers are simulated. WebGL 2 enables the interactive viewer. The map can also be used without WebGL. The site respects the reduced-motion setting.

The server stores ticket holder names, reservations and browser identifiers in reservations.sqlite. Use sample names. My tickets is scoped to the local browser cookie, and clearing it loses access. All browsers using this server share availability. The server validates fares and inventory at confirmation in a transaction. Seat selection is not a temporary hold. The application is designed for local use.

## Artwork

- [Indian vehicle illustrations](public/india.png) and [landscapes](public/landscape.png) are AI-generated.
- Blender source scenes are in [art](art/), with web exports in [public/models](public/models/). The cutaways, seats, station and event venues are assembled in Three.js. These are illustrative models. No operator specifications are implied.
- To regenerate assets from the project root, install bpy 5.3.1 in a Python 3.13 virtual environment and run `python art/fleet.py`, `python art/vehicles.py`, `python art/india.py`, then `python art/msrtc.py`. These commands overwrite the generated Blender and GLB assets. Blender is not required to run the site.
- The vehicle studies drew on [Mumbai rail references](https://www.freepressjournal.in/mumbai/indian-railways-staff-to-be-trained-via-virtual-reality-vr-to-maintain-local-trains-in-mumbai), [Vande Bharat imagery](https://timesofindia.indiatimes.com/business/india-business/vande-bharat-express-completes-4-years-know-routes-features-speed/photostory/97957728.cms) and [Karnataka Sarige imagery](https://in.pinterest.com/pin/ksrtc-sarige-ka-57-f-bus-parked-in-front-of-holenarsipura-depot--576108977346060022/). The web models are original. Malabar Travels is an illustrative service in this project.
- UI studies include [3D card interaction](https://ui.aceternity.com/components/3d-card-effect) and [modal motion](https://github.com/Jakubantalik/transitions.dev/blob/main/cli/free/modal.md).

## MSRTC bus chooser

Open Buses and swipe or drag the government bus photo. Arrow buttons, keyboard arrows and the labels below the photo also change buses. Choose a bus to open its interactive seat plan. Switch bus returns to the current selection. The private sleeper is available separately.

The five illustrative MSRTC services have independent inventory. Existing Karnataka Sarige tickets retain their original route. Generate the five bus models with `python art/msrtc.py`. Run `node scripts/bus-picker.mjs` against the running site to check swipe, keyboard, pointer and reopening behavior.

## Indian WebGL renders

| Service | Exterior | Cutaway | Seat preview |
| --- | --- | --- | --- |
| Express | [Train](renders/express.jpg) | [Layout](renders/express-layout.jpg) | [Chair car](renders/express-interior.jpg) |
| Mumbai Local | [Train](renders/mumbai-local.jpg) | [Layout](renders/mumbai-local-layout.jpg) | [Bench](renders/mumbai-local-interior.jpg) |
| Lal Pari | [Bus](renders/lal-pari.jpg) | [Layout](renders/lal-pari-layout.jpg) | [Seat](renders/lal-pari-interior.jpg) |
| Parivartan | [Bus](renders/parivartan.jpg) | [Layout](renders/parivartan-layout.jpg) | [Seat](renders/parivartan-interior.jpg) |
| Shivshahi | [Bus](renders/shivshahi.jpg) | [Layout](renders/shivshahi-layout.jpg) | [Seat](renders/shivshahi-interior.jpg) |
| Shivneri | [Bus](renders/shivneri.jpg) | [Layout](renders/shivneri-layout.jpg) | [Seat](renders/shivneri-interior.jpg) |
| Electric | [Bus](renders/electric.jpg) | [Layout](renders/electric-layout.jpg) | [Seat](renders/electric-interior.jpg) |
| Private sleeper | [Bus](renders/private-sleeper.jpg) | [Layout](renders/private-sleeper-layout.jpg) | [Berth](renders/private-sleeper-interior.jpg) |

## Tests

Run `npm test` for booking and inventory tests against an isolated in-memory database. With Seatly running locally and Chrome installed, run `node scripts/render.mjs` to capture the WebGL images, check seat comparison and verify the mobile layout.
