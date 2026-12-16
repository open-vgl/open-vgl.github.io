window.OPENVGL_CONTENT = {
  teasers: [
    { id: "canyon", title: "Through the canyon", src: "assets/teasers/edge-cleaned/canyon.mp4?v=vivid-cameras", poster: "assets/teasers/edge-cleaned/canyon.jpg?v=vivid-cameras", aspect: "1440 / 446" },
    { id: "coast", title: "Along the coast", src: "assets/teasers/edge-cleaned/coast.mp4?v=smaller-cameras", poster: "assets/teasers/edge-cleaned/coast.jpg?v=smaller-cameras", aspect: "1440 / 756" },
    { id: "cyclist", title: "Following the cyclist", src: "assets/teasers/edge-cleaned/cyclist.mp4", poster: "assets/teasers/edge-cleaned/cyclist.jpg", aspect: "1920 / 638" }
  ],
  categories: ["All scenes", "Static", "Dynamic", "Egocentric", "Robotic"],
  gallery: "assets/gallery/scenes.json?v=20261121-ego6",
  scenes: [],
  methods: [
    { id: "ours", label: "OpenVGL (Ours)" },
    { id: "omega", label: "VGGT-Ω" },
    { id: "da3", label: "DA3" },
    { id: "cut3r", label: "CUT3R" }
  ],
  tables: {
    geometry: {
      title: "Average performance across datasets",
      groups: [{ label: "3D labels", span: 1 }, { label: "Static camera", span: 2 }, { label: "Dynamic camera", span: 2 }, { label: "Depth", span: 2 }, { label: "Geometry", span: 2 }],
      columns: ["#Seq.", "AUC@3 ↑", "AUC@30 ↑", "AUC@3 ↑", "AUC@30 ↑", "AbsRel ↓", "δ₁.₂₅ ↑", "MSE ↓", "F@5% ↑"],
      directions: [0, -1, -1, -1, -1, 1, -1, 1, -1],
      rows: [
        { name: "DéjàView", values: ["167K", "49.21", "88.63", "21.06", "75.10", "0.0349", "97.53", "0.0503", "90.95"] },
        { name: "MapAnything", open: "none", values: ["180K", "20.85", "74.79", "6.33", "57.41", "0.0401", "97.69", "0.0700", "88.18"] },
        { name: "CUT3R", open: "full", values: ["240K", "15.28", "70.51", "7.25", "57.43", "0.0472", "96.11", "0.1011", "81.98"] },
        { name: "VGGT", open: "none", values: ["400K", "40.77", "80.15", "19.01", "70.53", "0.0435", "96.16", "0.0648", "84.85"] },
        { name: "π³", open: "none", values: ["≥500K", "52.43", "88.82", "19.05", "72.12", "0.0279", "98.08", "0.0363", "93.29"] },
        { name: "Flow3r", open: "none", values: ["≥520K", "49.36", "88.48", "21.52", "74.08", "0.0286", "97.92", "0.0393", "93.82"] },
        { name: "π⁴", values: ["≥1M", "55.93", "90.63", "25.32", "71.45", "0.0276", "98.27", "0.0357", "91.39"] },
        { name: "DA3-Giant", open: "data", values: ["1.2M", "52.82", "86.38", "33.27", "78.27", "0.0339", "97.80", "0.0447", "89.65"] },
        { name: "VGGT-Ω", open: "none", values: ["4M", "56.53", "89.74", "35.06", "79.76", "0.0375", "97.37", "0.0547", "90.32"] },
        { name: "OpenVGL (Ours)", open: "full", values: ["50K", "61.36", "90.36", "30.67", "78.93", "0.0264", "98.27", "0.0331", "93.92"], ours: true }
      ]
    },
    rankings: {
      title: "Average rankings across datasets",
      groups: [{ label: "3D labels", span: 1 }, { label: "Static camera", span: 2 }, { label: "Dynamic camera", span: 2 }, { label: "Depth", span: 2 }, { label: "Geometry", span: 2 }],
      columns: ["#Seq.", "AUC@3", "AUC@30", "AUC@3", "AUC@30", "AbsRel", "δ₁.₂₅", "MSE", "F@5%"],
      directions: [0, 1, 1, 1, 1, 1, 1, 1, 1],
      rows: [
        { name: "DéjàView", values: ["167K", "5.33", "4.67", "3.67", "3.67", "6.43", "6.86", "6.20", "6.40"] },
        { name: "MapAnything", values: ["180K", "8.67", "8.83", "9.33", "9.33", "7.00", "5.57", "7.00", "6.60"] },
        { name: "CUT3R", values: ["240K", "9.50", "9.33", "9.00", "9.33", "9.14", "9.00", "9.60", "8.80"] },
        { name: "VGGT", values: ["400K", "7.17", "7.17", "6.33", "6.33", "7.86", "8.14", "7.60", "8.20"] },
        { name: "π³", values: ["≥500K", "5.33", "5.17", "6.67", "6.33", "3.00", "4.14", "3.40", "3.40"] },
        { name: "Flow3r", values: ["≥520K", "5.33", "5.17", "5.67", "6.33", "3.71", "4.14", "2.60", "2.20"] },
        { name: "π⁴", values: ["≥1M", "3.83", "4.17", "6.33", "5.67", "3.57", "2.57", "4.20", "6.20"] },
        { name: "DA3-Giant", values: ["1.2M", "4.00", "4.17", "2.67", "3.33", "5.43", "5.29", "5.20", "4.60"] },
        { name: "VGGT-Ω", values: ["4M", "3.00", "3.50", "1.67", "1.67", "6.43", "6.29", "6.00", "6.20"] },
        { name: "OpenVGL (Ours)", values: ["50K", "2.67", "2.83", "3.67", "2.67", "2.43", "3.00", "3.20", "2.40"], ours: true }
      ]
    },
    representation: {
      title: "Evaluating the pre-trained representation",
      description: "Task-specific evaluation of the learned multi-view backbone.",
      note: "Placeholder table. Add the exact baseline names, metrics, and values from the paper before release.",
      columns: ["Multi-view depth", "Camera pose", "Scene flow", "Robot action"],
      rows: ["Baseline A", "Baseline B", "Baseline C", "OpenVGL (Ours)"].map(name => ({ name, values: Array(4).fill(null), ours: name.startsWith("OpenVGL") }))
    },
    ablation: {
      title: "Understanding the training design",
      description: "Controlled changes to the full configuration under the same training schedule.",
      note: "Placeholder table. Replace variant labels with the exact ablations and insert the measured results.",
      groups: [{ label: "Static camera", span: 2 }, { label: "Dynamic camera", span: 2 }, { label: "Depth", span: 2 }, { label: "Geometry", span: 2 }],
      columns: ["AUC@3 ↑", "AUC@30 ↑", "AUC@3 ↑", "AUC@30 ↑", "AbsRel ↓", "δ₁.₂₅ ↑", "MSE ↓", "F@5% ↑"],
      rows: ["Variant A", "Variant B", "Variant C", "Variant D", "Full configuration"].map(name => ({ name, values: Array(8).fill(null), ours: name === "Full configuration" }))
    }
  }
};
