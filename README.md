# Eight standalone 3D booking sites

Each folder is a complete Node 24 project with its own React app, Three.js models, server, dependencies, browser cookie and SQLite database. The homepage opens directly on the site's interactive model. Use **Choose seats** to enter the seating plan. Trains, Buses and Ferries also have a **Switch** button for changing vehicles.

| Project | Local address | Opening model |
| --- | --- | --- |
| [Flights](flights/) | [Port 4826](http://127.0.0.1:4826/) | Vista Air A320 |
| [Trains](trains/) | [Port 4827](http://127.0.0.1:4827/) | Vande Bharat |
| [Buses](buses/) | [Port 4828](http://127.0.0.1:4828/) | Malabar Travels sleeper |
| [Ferries](ferries/) | [Port 4829](http://127.0.0.1:4829/) | Marina Express |
| [Football](football/) | [Port 4830](http://127.0.0.1:4830/) | Crescent Stadium |
| [Basketball](basketball/) | [Port 4831](http://127.0.0.1:4831/) | Harbour Arena |
| [Concerts](concerts/) | [Port 4832](http://127.0.0.1:4832/) | Pulse Arena |
| [Cinema](cinema/) | [Port 4833](http://127.0.0.1:4833/) | Studio One |

## Run one site

Copy the folder you want, or open it in place. For example, run these commands from the repository root to start Trains.

```sh
cd trains
npm ci
npm run build
npm start
```

For development use `npm run dev` after installing dependencies. The default port is in the site's `site.js`. Set `PORT` to override it.

## Run multiple sites

The root contains optional development tools. From the root, run `npm ci`, `npm run build` and `npm start` to launch eight separate servers. To work on a subset, run commands such as `npm run dev -- trains buses`. Each build goes into its own folder's `dist` directory.

Each site stores sample reservations in its own `reservations.sqlite`. The former combined database at the repository root is left untouched. New sites start with empty ticket histories. Use sample names. Tickets belong to the browser cookie for that site. Clearing cookies loses access to those tickets.

All timings, fares, venues and schedules are illustrative. No real payments or provider reservations occur. The interactive viewer requires WebGL 2. The seat map works without WebGL.

## Artwork

- [Indian vehicle illustrations](public/india.png) and [landscapes](public/landscape.png) are AI-generated.
- Blender source scenes are in [art](art/), with web exports in [public/models](public/models/). The cutaways, seats, station and event venues are assembled in Three.js. These are illustrative models. No operator specifications are implied.
- To regenerate assets from the project root, install bpy 5.3.1 in a Python 3.13 virtual environment and run `python art/fleet.py`, `python art/vehicles.py`, `python art/india.py`, then `python art/msrtc.py`. These commands overwrite the original Blender and GLB assets. Copy updated exports from the root public directory to the relevant project's public directory and rebuild that project. Blender is not required to run the site.
- The vehicle studies drew on [Mumbai rail references](https://www.freepressjournal.in/mumbai/indian-railways-staff-to-be-trained-via-virtual-reality-vr-to-maintain-local-trains-in-mumbai), [Vande Bharat imagery](https://timesofindia.indiatimes.com/business/india-business/vande-bharat-express-completes-4-years-know-routes-features-speed/photostory/97957728.cms) and [Karnataka Sarige imagery](https://in.pinterest.com/pin/ksrtc-sarige-ka-57-f-bus-parked-in-front-of-holenarsipura-depot--576108977346060022/). The web models are original. Malabar Travels is an illustrative service in this project.
- UI studies include [3D card interaction](https://ui.aceternity.com/components/3d-card-effect) and [modal motion](https://github.com/Jakubantalik/transitions.dev/blob/main/cli/free/modal.md).

## MSRTC bus chooser

Open Buses, choose **Switch bus** and swipe or drag the government bus photo. Arrow buttons, keyboard arrows and the labels below the photo also change buses. Choose a bus to open its interactive seat plan. Switch bus returns to the current selection. The private sleeper is available separately.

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

From the repository root, run `npm test` to exercise the eight APIs, inventory and isolation checks. After building, use `npm run test:sites` for the 3D homepages and `node scripts/immersive.mjs` for desktop and mobile checkout. These browser tests use Chrome and temporary servers with in-memory databases.

With the travel sites running on their default ports, `npm run renders` captures the WebGL images.
