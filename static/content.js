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
        { name: "MapAnything", open: "none", values: ["180K", "20.85", "74.79", "6.33", "57.41", "0.0401", "97.69", "0.0700", "88.18"] },
        { name: "CUT3R", open: "full", values: ["240K", "15.28", "70.51", "7.25", "57.43", "0.0472", "96.11", "0.1011", "81.98"] },
        { name: "VGGT", open: "none", values: ["400K", "40.77", "80.15", "19.01", "70.53", "0.0435", "96.16", "0.0648", "84.85"] },
        { name: "π³", open: "none", values: ["≥500K", "52.43", "88.82", "19.05", "72.12", "0.0279", "98.08", "0.0363", "93.29"] },
        { name: "Flow3r", open: "none", values: ["520K", "49.36", "88.48", "21.52", "74.08", "0.0286", "97.92", "0.0393", "93.82"] },
        { name: "DA3-Giant", open: "data", values: ["1.2M", "52.82", "86.38", "33.27", "78.27", "0.0339", "97.80", "0.0447", "89.65"] },
        { name: "VGGT-Ω", open: "none", values: ["4M", "56.53", "89.74", "35.06", "79.76", "0.0375", "97.37", "0.0547", "90.32"] },
        { name: "OpenVGL (Ours)", open: "full", values: ["50K", "60.28", "89.98", "31.38", "79.17", "0.0264", "98.26", "0.0327", "93.89"], ours: true }
      ]
    },
    rankings: {
      "title": "Average rankings across datasets",
      "groups": [
        {
          "label": "3D labels",
          "span": 1
        },
        {
          "label": "Static camera",
          "span": 2
        },
        {
          "label": "Dynamic camera",
          "span": 2
        },
        {
          "label": "Depth",
          "span": 2
        },
        {
          "label": "Geometry",
          "span": 2
        }
      ],
      "columns": [
        "#Seq.",
        "AUC@3",
        "AUC@30",
        "AUC@3",
        "AUC@30",
        "AbsRel",
        "δ₁.₂₅",
        "MSE",
        "F@5%"
      ],
      "directions": [
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      "rows": [
        {
          "name": "MapAnything",
          "values": [
            "180K",
            "6.83",
            "7.00",
            "7.67",
            "7.67",
            "5.43",
            "4.43",
            "5.80",
            "5.40"
          ]
        },
        {
          "name": "CUT3R",
          "values": [
            "240K",
            "7.50",
            "7.33",
            "7.33",
            "7.33",
            "7.14",
            "7.00",
            "7.60",
            "7.20"
          ]
        },
        {
          "name": "VGGT",
          "values": [
            "400K",
            "5.50",
            "5.50",
            "5.00",
            "4.67",
            "6.14",
            "6.43",
            "6.00",
            "6.80"
          ]
        },
        {
          "name": "π³",
          "values": [
            "≥500K",
            "3.83",
            "3.83",
            "5.33",
            "5.00",
            "2.57",
            "3.29",
            "3.00",
            "3.40"
          ]
        },
        {
          "name": "Flow3r",
          "values": [
            "520K",
            "4.17",
            "4.17",
            "4.67",
            "5.00",
            "3.00",
            "3.14",
            "2.00",
            "2.20"
          ]
        },
        {
          "name": "DA3-Giant",
          "values": [
            "1.2M",
            "3.33",
            "3.00",
            "2.33",
            "2.67",
            "4.14",
            "4.00",
            "4.20",
            "3.80"
          ]
        },
        {
          "name": "VGGT-Ω",
          "values": [
            "4M",
            "2.67",
            "2.83",
            "1.33",
            "1.67",
            "5.29",
            "4.86",
            "5.00",
            "5.00"
          ]
        },
        {
          "name": "OpenVGL (Ours)",
          "values": [
            "50K",
            "2.17",
            "2.33",
            "2.33",
            "1.67",
            "2.29",
            "2.86",
            "2.40",
            "2.20"
          ],
          "ours": true
        }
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
