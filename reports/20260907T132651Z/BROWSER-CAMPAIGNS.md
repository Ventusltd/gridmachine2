# Continuous browser campaigns

Two independent user services run as vikram without a graphical login. Native Chrome sandbox and NoNewPrivileges remain enabled. Each service has its own persistent browser profile, flock and resumable state. MAPs uses CPU siblings 2/6; layers uses 3/7. Each is capped at 150% CPU and 3 GB memory. Mining uses the other two physical cores after activation.

MAP campaign: discover the current PipelineNews URL from the live homepage; record its HTML hash and Atlas current.json hash; enumerate all REPD pagination rows; require harvested count to match the UI total. Then use the real search control to locate each exact REPD MAP anchor and click it, retaining its actual URL. Do not replace root links with a newer candidate release. Each four-case batch begins with the 11386 control clicked in the same browser session. A failed control invalidates the batch and causes a 30-minute cooldown.

ENGINE_FIRED means confirmed matching identity, mapped state, installed engine, nonzero links, finite nonnegative nearest distance, displayed substation answer and no reported engine/failure-card faults. RESOLVED_UNMAPPED is a separate outcome and not a fired-engine count. Independent Haversine endpoint measurements use radius 6378.137 km and record deltas with a 5-metre comparison threshold. This checks arithmetic against the chosen endpoints, not global nearestness, route length, grid capacity or coordinate truth. Missing source endpoints remain explicit.

Layer campaign: enter Atlas via the actual Harbour Farm MAP button; discover unique data-layer-id checkbox controls, then turn each off/on through visible UI. Save both screenshots and MapLibre visibility/source-load states. Distinguish LAYER_RENDERED from LAYER_ENABLED_NO_FEATURES_IN_VIEW. This covers discovered layer switches at the control viewport; it does not test every location or non-checkbox basemap control. Unknown layer-to-style mapping remains unconfirmed.

Output under /mnt/toshiba/GLOBALGRID_WORKER:
- reports/BROWSER-MAPS.html
- reports/BROWSER-LAYERS.html
- reports/NEAREST-SUBSTATION-DISTANCES.csv
- state/browser-maps.json and browser-layers.json (each case committed)
- runs/browser-{maps,layers}-<timestamp>/ (screenshots, input and receipt)

Each campaign is keyed to pipeline HTML, Atlas pointer and harness source. Completed unchanged campaigns check again after 30 minutes; they do not repeatedly retest unchanged semantic failures. Live dependencies can change outside those two manifests: recorded evidence is a live observation, not complete immutable/offline closure. Root movement during a case yields STALE. Screenshots can rotate under the existing 100 GB policy; compact result state survives.

Stop: systemctl --user stop globalgrid-browser-maps globalgrid-browser-layers
Disable: systemctl --user disable --now globalgrid-browser-maps globalgrid-browser-layers
Logs: journalctl --user or logs/browser-maps.log and logs/browser-layers.log
