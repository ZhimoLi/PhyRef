# PhyRef: Referring to Interactive Objects Following Specific Physics Laws in Videos

[🌐 Project website](https://phyref.lee17eeovo.chatgpt.site) | [🤗 Dataset](https://zhimoli.github.io/PhyRef/)

We plan to release the PhyRef inference and evaluation code.

PhyRef is a referring video object segmentation benchmark. Given a video and an expression describing how objects behave under specific physical laws, the task is to segment every matching object in each frame.

## Dataset

### Download

Install the Hugging Face CLI and sign in to your account.

```bash
pip install -U huggingface_hub
hf auth login
```

Set `DATA` to your dataset directory.

```bash
export DATA=/path/to/PhyRef-data
hf download lee17ee/PhyRef --repo-type dataset --include "*.zip" --local-dir "$DATA"
```

The scene archives contain RGB frames, referring expressions and target masks. `manifests.zip` lists the expressions for each video.

### Directory structure after extraction

```text
$DATA/
├── manifests/
│   ├── scenes.jsonl                   # Scene paths
│   ├── inference.jsonl                # Referring expressions and paths to frame lists
│   ├── evaluation.jsonl               # Paths to ground-truth masks
│   ├── classified_expressions.csv     # Physical cue categories and object comparisons
│   ├── frames/<video_id>.json         # Frame list for one video
│   └── ...
├── SinglePhysics/
│   └── <scene>/
│       ├── CineCamera_11/rgb/         # RGB frames
│       ├── masks/CineCamera_11/       # Target masks (*.rle.json.gz)
│       ├── phys_ref_samples.json      # Referring expressions for this scene
│       ├── sampling_meta.json         # Frame indices and sampling rate
│       └── caption.txt
├── DoublePhysics/
└── TriplePhysics/
```

## Installation

Install PhyRef in a Python 3.11 environment.

```bash
git clone https://github.com/lee17ee/PhyRef.git
cd PhyRef
pip install -e ".[inference]"
```

PhyRef uses SAM 2 to segment and track the referred objects.

```bash
pip install wheel "setuptools>=68"
pip install --no-build-isolation \
  "git+https://github.com/facebookresearch/sam2.git@2b90b9f5ceec907a1c18123530e92e794ad901a4"
```

## Inference

### Download checkpoints

The Qwen3-VL baseline and Patchwise Temporal-Mean Reference (PTMR) use the same two checkpoints, [Qwen3-VL-8B-Instruct](https://huggingface.co/Qwen/Qwen3-VL-8B-Instruct/tree/0c351dd01ed87e9c1b53cbc748cba10e6187ff3b) and [SAM 2.1 Large](https://dl.fbaipublicfiles.com/segment_anything_2/092824/sam2.1_hiera_large.pt).

```bash
mkdir -p weights
QWEN="$PWD/weights/Qwen3-VL-8B-Instruct"
export SAM="$PWD/weights/sam2.1_hiera_large.pt"

hf download Qwen/Qwen3-VL-8B-Instruct \
  --revision 0c351dd01ed87e9c1b53cbc748cba10e6187ff3b \
  --local-dir "$QWEN"
curl -fL https://dl.fbaipublicfiles.com/segment_anything_2/092824/sam2.1_hiera_large.pt \
  -o "$SAM"
```

### Run the example

Run Qwen3-VL-8B with PTMR on the following example.

<details>
<summary>Video Segmentation Example</summary>

> segment the object travelling toward the tethered arrangement that first knocks the attached load aside and then continues into the mirror, breaking it with a second direct impact

![Original RGB video on the left and the binary ground-truth mask on the right](examples/data/example.gif)

</details>

```bash
python -m zipfile -e examples/data/example.zip data/example

phyref-infer --dataset data/example \
  --config configs/qwen3_vl_8b_ptmr.json \
  --model "$QWEN" --sam-checkpoint "$SAM" \
  --output outputs/example
```

The model saves one binary PNG mask per frame under `outputs/example/`.

### Run on the full dataset

Run Qwen3-VL-8B with or without PTMR.

```bash
# Baseline
bash scripts/run_baseline.sh qwen3_vl_8b "$QWEN"

# PTMR
bash scripts/run_ptmr.sh qwen3_vl_8b "$QWEN"
```

For other models, see [multimodal baselines](docs/baselines.md), [PTMR configurations](docs/ptmr.md) and [external RVOS methods](docs/rvos.md). To score your own predictions, see [Evaluation](docs/usage.md#evaluate-existing-predictions).

## Acknowledgments

We collected the videos and instance masks for PhyRef from <a href="https://github.com/vLAR-group/PhysInOne"><img src="https://github.githubassets.com/favicons/favicon.svg" width="16" height="16" alt=""> PhysInOne</a>. We thank the authors for their contribution to research on visual physical reasoning.

## Citation

```bibtex
@misc{phyref_dataset,
  author = {Li, Zhimo and Wu, Zongjian and Zhang, Lei},
  title = {{PhyRef}: Referring to Interactive Objects Following Specific Physics Laws in Videos},
  year = {2026},
  howpublished = {Hugging Face Datasets},
  url = {https://huggingface.co/datasets/lee17ee/PhyRef}
}
```
