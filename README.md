# InSAR for Surveyors and Engineers: Companion Apps

Interactive apps for the book *InSAR for Surveyors and Engineers: Satellite Deformation Monitoring of Ground, Buildings and Structures* by Yam Khoon Tor.

Each app opens with a worked example from the book. Change a setting and the charts and results update at once. The apps are plain HTML and JavaScript with no outside libraries, so they work online and offline, and nothing is sent anywhere.

## Use online

Open **https://yamkhoontor.github.io/InSARapps/** and choose an app.

## Use offline

1. On this page, press **Code**, then **Download ZIP**.
2. Unzip the folder anywhere on your computer.
3. Open `index.html` in Chrome, Edge, Firefox or Safari.

## The apps

| App | Name | Chapter | What it does |
|---|---|---|---|
| 1 | [Phase to Millimetres](apps/app01-phase-to-millimetres.html) | 1 | Convert phase to millimetres, find the quarter-wavelength limit, and see how much of a settlement the satellite sees. |
| 2 | [SAR Geometry](apps/app02-sar-geometry.html) | 2 | Wavelength, slant range and echo time, range and azimuth resolution, and the layover and shadow of a tall building. |
| 3 | [Interferometry](apps/app03-interferometry.html) | 3 | Height of ambiguity, DEM errors, wrapped and unwrapped profiles with an unwrapping error, and precision from coherence. |
| 4 | [LOS Decomposition](apps/app04-los-decomposition.html) | 4 | Set a true 3-D movement, see what ascending and descending passes record, and recover vertical and east–west movement. |
| 5 | [Atmosphere and Precision](apps/app05-atmosphere-and-precision.html) | 5 | See how a storm fakes a subsidence bowl, and how many images over how long a span give millimetre precision. |
| 6 | [DInSAR Limits](apps/app06-dinsar-limits.html) | 6 | Check whether a settlement trough is too steep or a movement too fast to be unwrapped from one pair. |
| 7 | [Time Series and SBAS](apps/app07-time-series-and-sbas.html) | 7 | Fit trend and seasonal terms to a time series, spot an unwrapping error, and solve a small SBAS network. |
| 8 | [Reference Points and Corner Reflectors](apps/app08-reference-and-reflectors.html) | 8 | See what a moving reference does, tie InSAR velocities to GNSS stations, and size a corner reflector. |
| 9 | [InSAR versus Levelling](apps/app09-insar-versus-levelling.html) | 9 | Compare InSAR with levelling: bias, standard deviation, RMS, a 1:1 plot and an error budget. |
| 10 | [Buildings: Thermal, Distortion and Tilt](apps/app10-buildings.html) | 10 | Separate thermal expansion from settlement, and compute angular distortion, tilt and a screening category. |
| 11 | [Tunnels, Bridges and Reclaimed Land](apps/app11-tunnels-bridges-reclaimed-land.html) | 11 | Fit a tunnel settlement trough to InSAR points, see bridge thermal dilation, and estimate remaining settlement of reclaimed land. |
| 12 | [Change Test and Early Warning](apps/app12-change-and-early-warning.html) | 12 | Test whether a velocity has changed, project a trend to the Alert and Work Suspension Levels, and try the inverse-velocity method. |
| 13 | [Image Planner](apps/app13-image-planner.html) | 13 | Work out how many images, over what time span and with how much storage, you need for a target precision. |
| 14 | [Proposal Checker](apps/app14-proposal-checker.html) | 14 | Check whether a provider's claimed precision is plausible, and whether your specification covers the items of Table 14.1. |

Chapter 15 (case studies) has no app.

## Notes

- Sign conventions follow the book: line-of-sight movement is positive towards the satellite; up, east and north are positive.
- Simulated data are illustrative. Results are similar to, but not always identical with, the figures in the book.
- The apps are for education. They do not replace professional judgement, project specifications or statutory requirements.

## Copyright

Copyright © 2026 Yam Khoon Tor. All rights reserved. See [LICENSE.md](LICENSE.md).
