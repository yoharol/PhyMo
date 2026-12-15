# PhyMo: Physically Grounded Monocular 3D Quadruped Motion Reconstruction Across Diverse Species

**Yuhan Wu**<sup>1,2</sup> · **Jenmy Zhang**<sup>2</sup>  
<sup>1</sup>The University of Tokyo · <sup>2</sup>Autodesk Research, Toronto

[![Project Page](https://img.shields.io/badge/Project_Page-GitHub_Pages-1B4965)](https://yuhan-wu.xyz/PhyMo/)
[![Paper PDF](https://img.shields.io/badge/Paper-PDF-1E6091)](docs/assets/PhyMo_paper.pdf)
[![Release Status](https://img.shields.io/badge/Code_%26_Corpus-Releasing_Soon-475569)](#release-roadmap)

**PhyMo** reconstructs 3D quadruped motion in world coordinates from **2D keypoint tracks** and camera information. An external tracker supplies the animal landmarks. In our experiments we use the 2D detections released by Kirin with AiM3D, mapped to 17 landmarks per frame.

The offline optimizer also uses background features tracked in the video to estimate camera motion. The neural models take the keypoint tracks, their reliability, camera intrinsics and estimated camera rotations. In the wild-video benchmarks, those rotations come from the offline fit. The GPU timings below measure reconstruction once these inputs are available. They exclude 2D tracking and camera rotation estimation.

---

## Overview

- **Factored Offline Reconstruction**: Decouples camera and trunk travel via static background optical-flow tracks, enforces clip-shared bilateral bone lengths, refines revisable four-foot contacts with finite-sole single rigid-body (SRB) balance and a continuous $C^2$ height spline (`2.7%` of finite-difference vertical ringing), and solves internal articulation with endpoint-preserving coplanar limb IK (`136 -> 0` stable-foot mid-joint jumps).
- **Two-Tier 23-Species 3D Corpus**:
  - **Strictly Verified Tier (`3,552` clips)**: Passes all four automated continuity, excursion, grounding, and dynamics gates for clean evaluation and standalone animation/simulation use.
  - **Full Quality-Scored Corpus (`20,906` clips)**: Preserves decoupled per-axis diagnostic scores so factorized loss weights extract geometric, contact, and morphology supervision across all views and species.
- **Feed-Forward Gravity-View Reconstructors**:
  - **Deterministic Temporal Transformer (`3.1 ms/clip` GPU)**: Exact constant bone lengths (`0.00%` drift), `5.95 px` median 2D alignment on `278` unseen wild clips (surpassing offline PhyMo's `6.69 px`).
  - **Quality-Conditioned Flow Matching DiT (`31.1 ms/clip` GPU)**: Reduces occluded-leg 3D error by `14.5%` and occluded stance slip by `16.3%` under sustained two-leg burst occlusion.

---

## Release Roadmap

The interactive Project Page and full paper PDF are live in [`docs/`](docs/):

- [x] Project Page & Interactive Video Benchmarks ([`docs/index.html`](docs/index.html))
- [x] Preprint Manuscript PDF ([`docs/assets/PhyMo_paper.pdf`](docs/assets/PhyMo_paper.pdf))
- [ ] Offline PhyMo Optimization Code & Checkpoints
- [ ] Feed-Forward Gravity-View & Flow Matching Training / Inference Code
- [ ] Two-Tier 23-Species 3D Corpus & Diagnostic Score Ledger

---

## Citation

```bibtex
@article{wu2026phymo,
  title   = {PhyMo: Physically Grounded Monocular 3D Quadruped Motion Reconstruction Across Diverse Species},
  author  = {Wu, Yuhan and Zhang, Jenmy},
  journal = {arXiv preprint},
  year    = {2026}
}
```
