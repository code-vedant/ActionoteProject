import React, { useRef, useEffect, useState, useCallback } from "react";
import DrawService from "../../Services/draw.service";
import { useSelector } from "react-redux";
import { decrypt, encrypt } from "@/Binders/Encypt";
import { useNavigate, useParams } from "react-router-dom";

const SWATCH_COLORS = [
  "#0f172a",
  "#ffffff",
  "#2563eb",
  "#0ea5e9",
  "#10b981",
  "#facc15",
  "#f97316",
  "#ef4444",
  "#ec4899",
  "#8b5cf6",
];

const CANVAS_PRESETS = [
  { id: "infinite", label: "Infinite", sub: "Unbounded", width: null, height: null },
  { id: "16:9", label: "16:9", sub: "1280 × 720", width: 1280, height: 720 },
  { id: "4:3", label: "4:3", sub: "1024 × 768", width: 1024, height: 768 },
  { id: "1:1", label: "1:1", sub: "800 × 800", width: 800, height: 800 },
  { id: "4:5", label: "4:5", sub: "640 × 800", width: 640, height: 800 },
  { id: "1k", label: "1K", sub: "1024 × 576", width: 1024, height: 576 },
  { id: "2k", label: "2K", sub: "2048 × 1152", width: 2048, height: 1152 },
  { id: "3k", label: "3K", sub: "3072 × 1728", width: 3072, height: 1728 },
  { id: "4k", label: "4K", sub: "3840 × 2160", width: 3840, height: 2160 },
];

const TOOLS = [
  { id: "select", label: "Select & Move", key: "V" },
  { id: "pan", label: "Pan Canvas (Hold Space)", key: "M" },
  { id: "pen", label: "Pen", key: "P" },
  { id: "highlighter", label: "Marker", key: "H" },
  { id: "line", label: "Line", key: "L" },
  { id: "arrow", label: "Arrow", key: "A" },
  { id: "rect", label: "Rectangle", key: "R" },
  { id: "ellipse", label: "Circle", key: "O" },
  { id: "diamond", label: "Diamond", key: "D" },
  { id: "text", label: "Text", key: "T" },
  { id: "eraser", label: "Eraser", key: "E" },
];

function ToolIcon({ id }) {
  const props = {
    className: "h-4 w-4",
    viewBox: "0 0 20 20",
    fill: "none",
    "aria-hidden": "true",
  };
  switch (id) {
    case "select":
      return (
        <svg {...props}>
          <path
            d="m4.5 3.5 11 5.2-4.7 1.6-1.6 4.7-4.7-11.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "pan":
      return (
        <svg {...props}>
          <path
            d="M10 3v14M3 10h14M10 3 7.5 5.5M10 3l2.5 2.5M10 17l-2.5-2.5M10 17l2.5-2.5M3 10l2.5-2.5M3 10l2.5 2.5M17 10l-2.5-2.5M17 10l-2.5 2.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "pen":
      return (
        <svg {...props}>
          <path
            d="M13.5 3.5a2.12 2.12 0 0 1 3 3L6.5 16.5 3 17l.5-3.5 10-10Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "highlighter":
      return (
        <svg {...props}>
          <path
            d="m11.5 3.5 5 5-7.5 7.5H4v-5l7.5-7.5ZM3 17h14"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "line":
      return (
        <svg {...props}>
          <path
            d="M4 16 16 4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "arrow":
      return (
        <svg {...props}>
          <path
            d="M4 16 16 4m0 0H8m8 0v8"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "rect":
      return (
        <svg {...props}>
          <rect
            x="3.5"
            y="4.5"
            width="13"
            height="11"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    case "ellipse":
      return (
        <svg {...props}>
          <circle
            cx="10"
            cy="10"
            r="6.5"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    case "diamond":
      return (
        <svg {...props}>
          <path
            d="M10 3 17 10l-7 7-7-7 7-7Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "text":
      return (
        <svg {...props}>
          <path
            d="M4.5 5h11M10 5v11M7.5 16h5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "eraser":
    default:
      return (
        <svg {...props}>
          <path
            d="m7 16-3.5-3.5a1.5 1.5 0 0 1 0-2.1l6.9-6.9a1.5 1.5 0 0 1 2.1 0l4 4a1.5 1.5 0 0 1 0 2.1L10.1 16H7Zm0 0h9.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

/* World-space bounding box for hit-testing, selection handles & auto-crop export */
function getElementBounds(el) {
  if (el.type === "pen" || el.type === "highlighter" || el.type === "eraser") {
    if (!el.points || el.points.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const pt of el.points) {
      if (pt.x < minX) minX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y > maxY) maxY = pt.y;
    }
    const pad = (el.strokeWidth || 4) * 1.5;
    return {
      x: minX - pad,
      y: minY - pad,
      w: Math.max(8, maxX - minX + pad * 2),
      h: Math.max(8, maxY - minY + pad * 2),
    };
  }
  if (el.type === "text") {
    const fontSize = Math.max(16, (el.strokeWidth || 4) * 4);
    const lines = (el.text || "").split("\n");
    const maxChars = Math.max(1, ...lines.map((l) => l.length));
    return {
      x: el.x,
      y: el.y,
      w: maxChars * fontSize * 0.58 + 12,
      h: lines.length * fontSize * 1.25 + 8,
    };
  }
  if (el.type === "image") {
    return { x: el.x, y: el.y, w: el.w, h: el.h };
  }
  const minX = Math.min(el.x1, el.x2);
  const minY = Math.min(el.y1, el.y2);
  return {
    x: minX,
    y: minY,
    w: Math.max(8, Math.abs(el.x2 - el.x1)),
    h: Math.max(8, Math.abs(el.y2 - el.y1)),
  };
}

/* Render a single vector/raster element in world coordinates */
function renderElement(ctx, el, bgColor) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (el.type === "image" && el.img) {
    ctx.drawImage(el.img, el.x, el.y, el.w, el.h);
    ctx.restore();
    return;
  }

  if (el.type === "pen" || el.type === "highlighter" || el.type === "eraser") {
    const pts = el.points || [];
    if (pts.length === 0) {
      ctx.restore();
      return;
    }
    ctx.beginPath();
    ctx.globalAlpha = el.type === "highlighter" ? 0.35 : (el.opacity ?? 1);
    ctx.strokeStyle = el.type === "eraser" ? bgColor : el.color;
    ctx.lineWidth =
      el.type === "highlighter"
        ? el.strokeWidth * 3
        : el.type === "eraser"
        ? el.strokeWidth * 2.5
        : el.strokeWidth;

    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    if (pts.length === 1) {
      ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.globalAlpha = el.opacity ?? 1;
  ctx.strokeStyle = el.color;
  ctx.fillStyle = el.color;
  ctx.lineWidth = el.strokeWidth;

  if (el.type === "line" || el.type === "arrow") {
    ctx.beginPath();
    ctx.moveTo(el.x1, el.y1);
    ctx.lineTo(el.x2, el.y2);
    ctx.stroke();

    if (el.type === "arrow") {
      const angle = Math.atan2(el.y2 - el.y1, el.x2 - el.x1);
      const headLen = Math.max(12, el.strokeWidth * 3.2);
      ctx.beginPath();
      ctx.moveTo(el.x2, el.y2);
      ctx.lineTo(
        el.x2 - headLen * Math.cos(angle - Math.PI / 6),
        el.y2 - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.moveTo(el.x2, el.y2);
      ctx.lineTo(
        el.x2 - headLen * Math.cos(angle + Math.PI / 6),
        el.y2 - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.stroke();
    }
  } else if (el.type === "rect") {
    const x = Math.min(el.x1, el.x2);
    const y = Math.min(el.y1, el.y2);
    const w = Math.abs(el.x2 - el.x1);
    const h = Math.abs(el.y2 - el.y1);
    const radius = Math.min(10, w / 6, h / 6);

    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, radius);
    } else {
      ctx.rect(x, y, w, h);
    }
    if (el.filled) {
      ctx.save();
      ctx.globalAlpha = (el.opacity ?? 1) * 0.2;
      ctx.fill();
      ctx.restore();
    }
    ctx.stroke();
  } else if (el.type === "ellipse") {
    const cx = (el.x1 + el.x2) / 2;
    const cy = (el.y1 + el.y2) / 2;
    const rx = Math.abs(el.x2 - el.x1) / 2;
    const ry = Math.abs(el.y2 - el.y1) / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    if (el.filled) {
      ctx.save();
      ctx.globalAlpha = (el.opacity ?? 1) * 0.2;
      ctx.fill();
      ctx.restore();
    }
    ctx.stroke();
  } else if (el.type === "diamond") {
    const cx = (el.x1 + el.x2) / 2;
    const cy = (el.y1 + el.y2) / 2;
    ctx.beginPath();
    ctx.moveTo(cx, el.y1);
    ctx.lineTo(el.x2, cy);
    ctx.lineTo(cx, el.y2);
    ctx.lineTo(el.x1, cy);
    ctx.closePath();
    if (el.filled) {
      ctx.save();
      ctx.globalAlpha = (el.opacity ?? 1) * 0.2;
      ctx.fill();
      ctx.restore();
    }
    ctx.stroke();
  } else if (el.type === "text" && el.text) {
    const fontSize = Math.max(16, (el.strokeWidth || 4) * 4);
    ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.textBaseline = "top";
    const lines = el.text.split("\n");
    lines.forEach((line, idx) => {
      ctx.fillText(line, el.x, el.y + idx * fontSize * 1.25);
    });
  }

  ctx.restore();
}

function DrawingCanvas() {
  const { id } = useParams();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const accessToken = useSelector((state) => state.auth.accessToken);

  const isNewDrawing = !id || id.trim() === "startedNewDrawing";

  // Studio & Preset State
  const [title, setTitle] = useState("Untitled Sketch");
  const [preset, setPreset] = useState(CANVAS_PRESETS[0]); // Default: Infinite
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);

  const [tool, setTool] = useState("pen");
  const [spacePanning, setSpacePanning] = useState(false);
  const [strokeColor, setStrokeColor] = useState("#2563eb");
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [opacity, setOpacity] = useState(1);
  const [filledShape, setFilledShape] = useState(false);
  const [canvasColor, setCanvasColor] = useState("#ffffff");
  const [gridMode, setGridMode] = useState("dots"); // 'dots' | 'lines' | 'none'

  // Infinite Camera State (world offset & zoom)
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const [viewportSize, setViewportSize] = useState({ width: 1280, height: 720 });
  const [panStart, setPanStart] = useState(null);

  // Vector Elements & History
  const [elements, setElements] = useState([]);
  const [draftElement, setDraftElement] = useState(null);
  const [redoStack, setRedoStack] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [dragOffset, setDragOffset] = useState(null);

  // Inline Text Input Overlay (stored in world coords)
  const [textDraft, setTextDraft] = useState(null);

  // UI Popovers & Feedback
  const [styleOpen, setStyleOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);

  const activeTool = spacePanning ? "pan" : tool;
  const isFixedArtboard = preset.width !== null && preset.height !== null;

  useEffect(() => {
    document.title = `${title} | Canvas Studio | Actionote`;
  }, [title]);

  const showNotice = (type, text) => {
    setStatusNotice({ type, text });
    setTimeout(() => setStatusNotice(null), 3000);
  };

  // Resize observer so the viewport canvas always fills 100% of available space
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setViewportSize({
            width: Math.floor(width),
            height: Math.floor(height),
          });
        }
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Switch preset & automatically fit fixed artboards (1K/2K/3K/4K/aspect ratios) to screen
  const handleSelectPreset = (nextPreset) => {
    setPreset(nextPreset);
    setPresetMenuOpen(false);

    if (nextPreset.width && nextPreset.height) {
      const pad = 160;
      const fitZoom = Math.min(
        1,
        Math.max(
          0.15,
          Math.min(
            (viewportSize.width - pad) / nextPreset.width,
            (viewportSize.height - pad) / nextPreset.height
          )
        )
      );
      setCamera({ x: 0, y: 0, zoom: +fitZoom.toFixed(3) });
    } else {
      setCamera({ x: 0, y: 0, zoom: 1 });
    }
  };

  // Load existing saved drawing into world origin (0,0) as a movable base layer
  useEffect(() => {
    if (isNewDrawing || !accessToken) return;
    let isMounted = true;

    const loadDrawing = async () => {
      try {
        const res = await DrawService.getDrawingById(decrypt(id), accessToken);
        const raw = res?.data?.drawing;
        if (res?.data?.title && isMounted) {
          setTitle(res.data.title);
        }
        if (!raw || !isMounted) return;

        const img = new Image();
        img.onload = () => {
          if (!isMounted) return;
          setElements([
            {
              id: "base-layer",
              type: "image",
              img,
              x: -img.width / 2,
              y: -img.height / 2,
              w: img.width,
              h: img.height,
            },
          ]);
        };
        img.src = raw.startsWith("data:")
          ? raw
          : `data:image/png;base64,${raw}`;
      } catch (error) {
        console.error("Error loading drawing:", error.message);
      }
    };

    loadDrawing();
    return () => {
      isMounted = false;
    };
  }, [id, isNewDrawing, accessToken]);

  // Coordinate Transforms: Screen <-> Infinite World
  const screenToWorld = useCallback(
    (clientX, clientY) => {
      const rect = canvasRef.current.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: (sx - viewportSize.width / 2) / camera.zoom - camera.x,
        y: (sy - viewportSize.height / 2) / camera.zoom - camera.y,
      };
    },
    [camera, viewportSize.width, viewportSize.height]
  );

  const worldToScreen = useCallback(
    (wx, wy) => ({
      x: (wx + camera.x) * camera.zoom + viewportSize.width / 2,
      y: (wy + camera.y) * camera.zoom + viewportSize.height / 2,
    }),
    [camera, viewportSize.width, viewportSize.height]
  );

  // Main HiDPI Render Loop (supports both Infinite and Fixed Artboard modes)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = viewportSize.width * dpr;
    canvas.height = viewportSize.height * dpr;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDarkPaper =
      canvasColor.toLowerCase() === "#151a24" ||
      canvasColor.toLowerCase() === "#0b1018";

    // 1. Backdrop Fill
    if (isFixedArtboard) {
      // Subtle studio desk backdrop surrounding the fixed artboard
      ctx.fillStyle = isDarkPaper ? "#080c12" : "#eef2f7";
      ctx.fillRect(0, 0, viewportSize.width, viewportSize.height);
    } else {
      ctx.fillStyle = canvasColor;
      ctx.fillRect(0, 0, viewportSize.width, viewportSize.height);
    }

    // Helper to draw dot/line grid
    const drawGrid = (clipToArtboard) => {
      if (gridMode === "none") return;
      const baseStep = 32;
      const step = baseStep * camera.zoom;
      if (step < 8) return;

      const originScreen = worldToScreen(0, 0);
      const startX = ((originScreen.x % step) + step) % step;
      const startY = ((originScreen.y % step) + step) % step;

      ctx.save();
      if (clipToArtboard && isFixedArtboard) {
        const topLeft = worldToScreen(-preset.width / 2, -preset.height / 2);
        ctx.beginPath();
        ctx.rect(
          topLeft.x,
          topLeft.y,
          preset.width * camera.zoom,
          preset.height * camera.zoom
        );
        ctx.clip();
      }

      if (gridMode === "dots") {
        ctx.fillStyle = isDarkPaper
          ? "rgba(255,255,255,0.16)"
          : "rgba(15,23,42,0.16)";
        const radius = Math.min(2, Math.max(0.9, 1.3 * camera.zoom));
        for (let x = startX; x < viewportSize.width; x += step) {
          for (let y = startY; y < viewportSize.height; y += step) {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (gridMode === "lines") {
        ctx.strokeStyle = isDarkPaper
          ? "rgba(255,255,255,0.07)"
          : "rgba(15,23,42,0.07)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = startX; x < viewportSize.width; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, viewportSize.height);
        }
        for (let y = startY; y < viewportSize.height; y += step) {
          ctx.moveTo(0, y);
          ctx.lineTo(viewportSize.width, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    };

    // 2. If Fixed Artboard (1K/2K/3K/4K/Aspect Ratio), draw artboard paper + border
    if (isFixedArtboard) {
      const topLeft = worldToScreen(-preset.width / 2, -preset.height / 2);
      const boardW = preset.width * camera.zoom;
      const boardH = preset.height * camera.zoom;

      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = canvasColor;
      ctx.fillRect(topLeft.x, topLeft.y, boardW, boardH);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = "rgba(37, 99, 235, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(topLeft.x, topLeft.y, boardW, boardH);

      // Dimension label above top-left corner of the artboard
      ctx.fillStyle = "#64748b";
      ctx.font = "600 11px Inter, system-ui, sans-serif";
      ctx.fillText(
        `${preset.label} · ${preset.width} × ${preset.height} px`,
        topLeft.x,
        topLeft.y - 8
      );
      ctx.restore();

      drawGrid(true);
    } else {
      drawGrid(false);

      // Subtle Origin Crosshair at World (0, 0) in Infinite Mode
      const originScreen = worldToScreen(0, 0);
      if (
        originScreen.x >= -20 &&
        originScreen.x <= viewportSize.width + 20 &&
        originScreen.y >= -20 &&
        originScreen.y <= viewportSize.height + 20
      ) {
        ctx.save();
        ctx.strokeStyle = "rgba(37, 99, 235, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(originScreen.x - 8, originScreen.y);
        ctx.lineTo(originScreen.x + 8, originScreen.y);
        ctx.moveTo(originScreen.x, originScreen.y - 8);
        ctx.lineTo(originScreen.x, originScreen.y + 8);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Apply Camera Transform & Render Elements (clipped to artboard if fixed preset)
    ctx.save();
    ctx.translate(viewportSize.width / 2, viewportSize.height / 2);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(camera.x, camera.y);

    if (isFixedArtboard) {
      ctx.beginPath();
      ctx.rect(-preset.width / 2, -preset.height / 2, preset.width, preset.height);
      ctx.clip();
    }

    const allToDraw = draftElement ? [...elements, draftElement] : elements;
    for (const el of allToDraw) {
      renderElement(ctx, el, canvasColor);
    }
    ctx.restore();

    // 4. Selection Bounding Box (drawn unclipped so handles remain visible)
    if (selectedId) {
      const sel = elements.find((item) => item.id === selectedId);
      if (sel) {
        ctx.save();
        ctx.translate(viewportSize.width / 2, viewportSize.height / 2);
        ctx.scale(camera.zoom, camera.zoom);
        ctx.translate(camera.x, camera.y);

        const b = getElementBounds(sel);
        const pad = 8 / camera.zoom;
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 1.5 / camera.zoom;
        ctx.setLineDash([5 / camera.zoom, 4 / camera.zoom]);
        ctx.strokeRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
        ctx.setLineDash([]);
        ctx.fillStyle = "#ffffff";
        const r = 4 / camera.zoom;
        const corners = [
          [b.x - pad, b.y - pad],
          [b.x + b.w + pad, b.y - pad],
          [b.x - pad, b.y + b.h + pad],
          [b.x + b.w + pad, b.y + b.h + pad],
        ];
        corners.forEach(([cx, cy]) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      }
    }
  }, [
    viewportSize,
    canvasColor,
    gridMode,
    camera,
    elements,
    draftElement,
    selectedId,
    isFixedArtboard,
    preset,
    worldToScreen,
  ]);

  // Wheel / Trackpad Pan & Zoom
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;

        setCamera((prev) => {
          const nextZoom = Math.min(4, Math.max(0.1, prev.zoom * zoomFactor));
          const wx = (sx - viewportSize.width / 2) / prev.zoom - prev.x;
          const wy = (sy - viewportSize.height / 2) / prev.zoom - prev.y;
          const nextX = (sx - viewportSize.width / 2) / nextZoom - wx;
          const nextY = (sy - viewportSize.height / 2) / nextZoom - wy;
          return { x: nextX, y: nextY, zoom: nextZoom };
        });
      } else {
        setCamera((prev) => ({
          ...prev,
          x: prev.x - e.deltaX / prev.zoom,
          y: prev.y - e.deltaY / prev.zoom,
        }));
      }
    };

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", handleWheel);
  }, [viewportSize.width, viewportSize.height]);

  const handleUndo = useCallback(() => {
    setElements((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [...r, last]);
      return prev.slice(0, -1);
    });
    setSelectedId(null);
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[prev.length - 1];
      setElements((els) => [...els, next]);
      return prev.slice(0, -1);
    });
  }, []);

  const handleDeleteSelected = useCallback(() => {
    if (!selectedId) return;
    setElements((prev) => prev.filter((item) => item.id !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  // Fit view to fixed artboard OR all elements in infinite mode
  const handleFitView = () => {
    if (isFixedArtboard) {
      handleSelectPreset(preset);
      return;
    }

    if (elements.length === 0) {
      setCamera({ x: 0, y: 0, zoom: 1 });
      return;
    }

    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const el of elements) {
      const b = getElementBounds(el);
      if (b.x < minX) minX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.x + b.w > maxX) maxX = b.x + b.w;
      if (b.y + b.h > maxY) maxY = b.y + b.h;
    }
    const contentW = Math.max(100, maxX - minX);
    const contentH = Math.max(100, maxY - minY);
    const pad = 120;
    const nextZoom = Math.min(
      1.5,
      Math.max(
        0.15,
        Math.min(
          (viewportSize.width - pad) / contentW,
          (viewportSize.height - pad) / contentH
        )
      )
    );
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    setCamera({ x: -centerX, y: -centerY, zoom: nextZoom });
  };

  // Keyboard shortcuts + Spacebar temporary pan
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return;
      }

      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        setSpacePanning(true);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        handleDeleteSelected();
        return;
      }

      const keyUpper = e.key.toUpperCase();
      const matched = TOOLS.find((t) => t.key === keyUpper);
      if (matched) {
        setTool(matched.id);
        if (matched.id !== "select") setSelectedId(null);
      }
    };

    const onKeyUp = (e) => {
      if (e.code === "Space") {
        setSpacePanning(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [handleUndo, handleRedo, handleDeleteSelected, selectedId]);

  const commitTextDraft = () => {
    if (!textDraft) return;
    const trimmed = textDraft.value.trim();
    if (trimmed) {
      setElements((prev) => [
        ...prev,
        {
          id: crypto.randomUUID?.() || String(Date.now()),
          type: "text",
          x: textDraft.wx,
          y: textDraft.wy,
          text: trimmed,
          color: strokeColor,
          strokeWidth,
          opacity,
        },
      ]);
      setRedoStack([]);
    }
    setTextDraft(null);
  };

  const handlePointerDown = (e) => {
    if (presetMenuOpen) setPresetMenuOpen(false);
    if (styleOpen) setStyleOpen(false);

    if (textDraft) {
      commitTextDraft();
      return;
    }

    if (e.button === 1 || activeTool === "pan") {
      e.currentTarget.setPointerCapture(e.pointerId);
      setPanStart({
        clientX: e.clientX,
        clientY: e.clientY,
        camX: camera.x,
        camY: camera.y,
      });
      return;
    }

    const pt = screenToWorld(e.clientX, e.clientY);

    if (activeTool === "text") {
      setTextDraft({ wx: pt.x, wy: pt.y, value: "" });
      return;
    }

    if (activeTool === "select") {
      const hitPad = 10 / camera.zoom;
      for (let i = elements.length - 1; i >= 0; i--) {
        const b = getElementBounds(elements[i]);
        if (
          pt.x >= b.x - hitPad &&
          pt.x <= b.x + b.w + hitPad &&
          pt.y >= b.y - hitPad &&
          pt.y <= b.y + b.h + hitPad
        ) {
          setSelectedId(elements[i].id);
          setDragOffset({ startX: pt.x, startY: pt.y, snapshot: elements[i] });
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      }
      setSelectedId(null);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    const idNew = crypto.randomUUID?.() || String(Date.now());

    if (
      activeTool === "pen" ||
      activeTool === "highlighter" ||
      activeTool === "eraser"
    ) {
      setDraftElement({
        id: idNew,
        type: activeTool,
        points: [pt],
        color: strokeColor,
        strokeWidth,
        opacity,
      });
    } else {
      setDraftElement({
        id: idNew,
        type: activeTool,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y,
        color: strokeColor,
        strokeWidth,
        opacity,
        filled: filledShape,
      });
    }
  };

  const handlePointerMove = (e) => {
    if (panStart) {
      const dx = (e.clientX - panStart.clientX) / camera.zoom;
      const dy = (e.clientY - panStart.clientY) / camera.zoom;
      setCamera((prev) => ({
        ...prev,
        x: panStart.camX + dx,
        y: panStart.camY + dy,
      }));
      return;
    }

    const pt = screenToWorld(e.clientX, e.clientY);

    if (activeTool === "select" && dragOffset && selectedId) {
      const dx = pt.x - dragOffset.startX;
      const dy = pt.y - dragOffset.startY;
      const orig = dragOffset.snapshot;

      setElements((prev) =>
        prev.map((item) => {
          if (item.id !== selectedId) return item;
          if (orig.points) {
            return {
              ...orig,
              points: orig.points.map((p) => ({ x: p.x + dx, y: p.y + dy })),
            };
          }
          if (orig.type === "text" || orig.type === "image") {
            return { ...orig, x: orig.x + dx, y: orig.y + dy };
          }
          return {
            ...orig,
            x1: orig.x1 + dx,
            y1: orig.y1 + dy,
            x2: orig.x2 + dx,
            y2: orig.y2 + dy,
          };
        })
      );
      return;
    }

    if (!draftElement) return;

    if (
      draftElement.type === "pen" ||
      draftElement.type === "highlighter" ||
      draftElement.type === "eraser"
    ) {
      setDraftElement((prev) => ({
        ...prev,
        points: [...prev.points, pt],
      }));
    } else {
      let targetX = pt.x;
      let targetY = pt.y;
      if (e.shiftKey) {
        const dx = pt.x - draftElement.x1;
        const dy = pt.y - draftElement.y1;
        const size = Math.max(Math.abs(dx), Math.abs(dy));
        targetX = draftElement.x1 + Math.sign(dx || 1) * size;
        targetY = draftElement.y1 + Math.sign(dy || 1) * size;
      }
      setDraftElement((prev) => ({
        ...prev,
        x2: targetX,
        y2: targetY,
      }));
    }
  };

  const handlePointerUp = () => {
    if (panStart) {
      setPanStart(null);
      return;
    }
    if (dragOffset) {
      setDragOffset(null);
      return;
    }
    if (!draftElement) return;
    setElements((prev) => [...prev, draftElement]);
    setRedoStack([]);
    setDraftElement(null);
  };

  const handleClearCanvas = () => {
    setElements([]);
    setRedoStack([]);
    setSelectedId(null);
  };

  // Export PNG: exact resolution (1K/2K/3K/4K/aspect) when fixed, or auto-cropped when infinite
  const exportFinalPNG = () => {
    const tempCanvas = document.createElement("canvas");
    const tCtx = tempCanvas.getContext("2d");

    if (isFixedArtboard) {
      tempCanvas.width = preset.width;
      tempCanvas.height = preset.height;

      tCtx.fillStyle = canvasColor;
      tCtx.fillRect(0, 0, preset.width, preset.height);

      tCtx.save();
      tCtx.translate(preset.width / 2, preset.height / 2);
      for (const el of elements) {
        renderElement(tCtx, el, canvasColor);
      }
      tCtx.restore();

      return tempCanvas.toDataURL("image/png");
    }

    // Infinite Mode: Auto-crop around all drawn elements
    const pad = 48;
    if (elements.length === 0) {
      tempCanvas.width = 1280;
      tempCanvas.height = 720;
      tCtx.fillStyle = canvasColor;
      tCtx.fillRect(0, 0, 1280, 720);
      return tempCanvas.toDataURL("image/png");
    }

    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const el of elements) {
      const b = getElementBounds(el);
      if (b.x < minX) minX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.x + b.w > maxX) maxX = b.x + b.w;
      if (b.y + b.h > maxY) maxY = b.y + b.h;
    }

    const width = Math.max(320, Math.ceil(maxX - minX + pad * 2));
    const height = Math.max(240, Math.ceil(maxY - minY + pad * 2));
    tempCanvas.width = width;
    tempCanvas.height = height;

    tCtx.fillStyle = canvasColor;
    tCtx.fillRect(0, 0, width, height);

    tCtx.save();
    tCtx.translate(-minX + pad, -minY + pad);
    for (const el of elements) {
      renderElement(tCtx, el, canvasColor);
    }
    tCtx.restore();

    return tempCanvas.toDataURL("image/png");
  };

  const downloadPNG = () => {
    const dataURL = exportFinalPNG();
    const link = document.createElement("a");
    link.href = dataURL;
    const suffix = isFixedArtboard ? `-${preset.id}` : "-infinite";
    link.download = `${title.toLowerCase().replace(/\s+/g, "-") || "sketch"}${suffix}.png`;
    link.click();
  };

  const saveDrawing = async () => {
    setSaving(true);
    try {
      const dataURL = exportFinalPNG();
      const res = await DrawService.saveDrawing(
        { drawing: dataURL, title: title.trim() || "Untitled Sketch" },
        accessToken
      );
      showNotice("success", "Sketch saved.");
      navigate(`/dashboard/draw/${encrypt(res.data._id)}`, { replace: true });
    } catch (error) {
      console.error("Error saving drawing:", error);
      showNotice("error", "Failed to save sketch.");
    } finally {
      setSaving(false);
    }
  };

  const updateDrawing = async () => {
    setSaving(true);
    try {
      const dataURL = exportFinalPNG();
      await DrawService.updateDrawing(
        {
          drawId: decrypt(id),
          drawing: dataURL,
          title: title.trim() || "Untitled Sketch",
        },
        accessToken
      );
      showNotice("success", "Sketch updated.");
    } catch (error) {
      console.error("Error updating drawing:", error);
      showNotice("error", "Failed to update sketch.");
    } finally {
      setSaving(false);
    }
  };

  const deleteDrawing = async () => {
    setSaving(true);
    try {
      await DrawService.deleteDrawingById(decrypt(id), accessToken);
      navigate("/dashboard/draw");
    } catch (error) {
      console.error(error.message);
      showNotice("error", "Failed to delete sketch.");
      setSaving(false);
    }
  };

  const isShapeTool = ["rect", "ellipse", "diamond"].includes(activeTool);
  const textScreenPos = textDraft
    ? worldToScreen(textDraft.wx, textDraft.wy)
    : null;

  return (
    <div
      ref={containerRef}
      className="relative h-[calc(100vh-4rem)] w-full overflow-hidden select-none"
    >
      {/* Full-Bleed Infinite / Artboard HTML5 Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          width: `${viewportSize.width}px`,
          height: `${viewportSize.height}px`,
          touchAction: "none",
        }}
        className={`block ${
          activeTool === "pan"
            ? panStart
              ? "cursor-grabbing"
              : "cursor-grab"
            : activeTool === "select"
            ? "cursor-move"
            : activeTool === "text"
            ? "cursor-text"
            : "cursor-crosshair"
        }`}
      />

      {/* Inline World-Anchored Text Input */}
      {textDraft && textScreenPos && (
        <div
          style={{ left: `${textScreenPos.x}px`, top: `${textScreenPos.y}px` }}
          className="absolute z-30 -translate-y-1/2"
        >
          <input
            type="text"
            autoFocus
            value={textDraft.value}
            onChange={(e) =>
              setTextDraft((prev) => ({ ...prev, value: e.target.value }))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") commitTextDraft();
              if (e.key === "Escape") setTextDraft(null);
            }}
            onBlur={commitTextDraft}
            placeholder="Type note & press Enter..."
            style={{ color: strokeColor }}
            className="min-w-[200px] rounded-xl border-2 border-blue-600 bg-white/95 px-3 py-1.5 text-sm font-semibold shadow-xl outline-none dark:bg-[#151a24]/95"
          />
        </div>
      )}

      {/* Floating Top-Left Pill: Gallery Back + Title + Canvas Size / Infinite Selector */}
      <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 p-1.5 shadow-lg shadow-slate-900/5 backdrop-blur-md dark:border-white/10 dark:bg-[#151a24]/95">
          <button
            type="button"
            onClick={() => navigate("/dashboard/draw")}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
              <path
                d="M15 10H5m5-5-5 5 5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Gallery</span>
          </button>

          <span className="h-4 w-px bg-slate-200 dark:bg-white/10" />

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Board title"
            className="w-36 rounded-full bg-transparent px-2.5 py-1 text-xs font-semibold text-slate-900 outline-none transition focus:bg-slate-100 dark:text-white dark:focus:bg-white/10 sm:w-48"
          />
        </div>

        {/* Canvas Size / Resolution Picker (Infinite, 16:9, 4:3, 1:1, 4:5, 1K, 2K, 3K, 4K) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setPresetMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-lg shadow-slate-900/5 backdrop-blur-md transition hover:border-blue-600 dark:border-white/10 dark:bg-[#151a24]/95 dark:text-slate-100"
          >
            <span className="inline-flex h-2 w-2 rounded-full bg-blue-600" />
            <span>{preset.label}</span>
            <span className="hidden text-[11px] font-normal text-slate-400 sm:inline">
              {preset.sub}
            </span>
            <svg
              className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                presetMenuOpen ? "rotate-180" : ""
              }`}
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="m5 7.5 5 5 5-5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {presetMenuOpen && (
            <div className="absolute left-0 top-12 z-50 w-64 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-[#151a24]">
              <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Canvas Mode &amp; Resolution
              </p>
              <div className="max-h-72 space-y-0.5 overflow-y-auto">
                {CANVAS_PRESETS.map((item) => {
                  const active = preset.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectPreset(item)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                        active
                          ? "bg-[#101c32] font-semibold text-white dark:bg-blue-600"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`text-[11px] ${
                          active
                            ? "text-blue-200"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {item.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Top-Right Pill: Grid, Export & Save */}
      <div className="absolute right-4 top-4 z-20 flex flex-wrap items-center gap-2">
        {statusNotice && (
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold shadow-md ${
              statusNotice.type === "error"
                ? "bg-rose-600 text-white"
                : "bg-emerald-600 text-white"
            }`}
          >
            {statusNotice.text}
          </span>
        )}

        <div className="flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 p-1.5 shadow-lg shadow-slate-900/5 backdrop-blur-md dark:border-white/10 dark:bg-[#151a24]/95">
          <button
            type="button"
            onClick={() =>
              setGridMode((prev) =>
                prev === "dots" ? "lines" : prev === "lines" ? "none" : "dots"
              )
            }
            className="hidden rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 sm:inline-block"
          >
            Grid: <span className="capitalize text-blue-600">{gridMode}</span>
          </button>

          <button
            type="button"
            onClick={downloadPNG}
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-white/10"
          >
            Export {isFixedArtboard ? preset.label : "PNG"}
          </button>

          {!isNewDrawing && (
            <button
              type="button"
              onClick={deleteDrawing}
              disabled={saving}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              Delete
            </button>
          )}

          <button
            type="button"
            onClick={isNewDrawing ? saveDrawing : updateDrawing}
            disabled={saving}
            className="rounded-full bg-[#101c32] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {saving ? "Saving..." : isNewDrawing ? "Save" : "Update"}
          </button>
        </div>
      </div>

      {/* Floating Bottom-Left Viewport HUD: Zoom, Fit & Coordinates */}
      <div className="absolute bottom-4 left-4 z-20 hidden items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-lg shadow-slate-900/5 backdrop-blur-md dark:border-white/10 dark:bg-[#151a24]/95 dark:text-slate-200 lg:flex">
        <button
          type="button"
          onClick={() =>
            setCamera((c) => ({
              ...c,
              zoom: Math.max(0.1, +(c.zoom - 0.1).toFixed(2)),
            }))
          }
          aria-label="Zoom out"
          className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10"
        >
          −
        </button>
        <button
          type="button"
          onClick={() => setCamera((c) => ({ ...c, zoom: 1 }))}
          title="Reset zoom to 100%"
          className="px-1.5 text-[11px]"
        >
          {Math.round(camera.zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() =>
            setCamera((c) => ({
              ...c,
              zoom: Math.min(4, +(c.zoom + 0.1).toFixed(2)),
            }))
          }
          aria-label="Zoom in"
          className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10"
        >
          +
        </button>

        <span className="h-4 w-px bg-slate-200 dark:bg-white/10" />

        <button
          type="button"
          onClick={handleFitView}
          title={isFixedArtboard ? "Fit artboard to screen" : "Center view on artwork"}
          className="rounded-full px-2.5 py-1 text-[11px] text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
        >
          Fit
        </button>

        <span className="px-1.5 font-mono text-[10px] text-slate-400">
          {Math.round(-camera.x)}, {Math.round(-camera.y)}
        </span>
      </div>

      {/* Floating Bottom-Center Studio Tool Dock */}
      <div className="absolute bottom-4 left-1/2 z-20 flex w-fit max-w-[94vw] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/95 px-3 py-2 shadow-xl shadow-slate-900/10 backdrop-blur-md dark:border-white/10 dark:bg-[#151a24]/95 sm:rounded-full">
        {/* Tool Buttons */}
        <div className="flex flex-wrap items-center gap-0.5">
          {TOOLS.map((item) => {
            const active = activeTool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={`${item.label} (${item.key})`}
                aria-label={item.label}
                onClick={() => {
                  setTool(item.id);
                  if (item.id !== "select") setSelectedId(null);
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                  active
                    ? "bg-[#101c32] text-white shadow-xs dark:bg-blue-600"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                <ToolIcon id={item.id} />
              </button>
            );
          })}
        </div>

        <span className="mx-1 hidden h-5 w-px bg-slate-200 dark:bg-white/10 sm:inline-block" />

        {/* Stroke Color, Size, Fill & Opacity Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setStyleOpen((prev) => !prev)}
            className="flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-[#f7f9fc] px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
          >
            <span
              className="h-4 w-4 rounded-full border border-slate-300 dark:border-white/30"
              style={{ backgroundColor: strokeColor }}
            />
            <span>{strokeWidth}px</span>
          </button>

          {styleOpen && (
            <div className="absolute bottom-14 left-1/2 z-50 w-64 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-white/10 dark:bg-[#151a24]">
              <div className="mb-3 grid grid-cols-5 gap-2">
                {SWATCH_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setStrokeColor(hex)}
                    style={{ backgroundColor: hex }}
                    aria-label={`Color ${hex}`}
                    className={`h-7 w-7 rounded-full border transition hover:scale-110 ${
                      strokeColor === hex
                        ? "ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-[#151a24]"
                        : "border-slate-300 dark:border-white/20"
                    }`}
                  />
                ))}
              </div>

              <div className="mb-3 flex items-center justify-between border-y border-slate-100 py-2.5 dark:border-white/10">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <input
                    type="color"
                    value={strokeColor}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span>Custom ink</span>
                </label>

                {isShapeTool && (
                  <button
                    type="button"
                    onClick={() => setFilledShape((f) => !f)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      filledShape
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    {filledShape ? "Filled" : "Outline"}
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>Stroke width</span>
                    <span>{strokeWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="32"
                    value={strokeWidth}
                    onChange={(e) => setStrokeWidth(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>Opacity</span>
                    <span>{Math.round(opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={opacity}
                    onChange={(e) => setOpacity(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Paper Background Swatches */}
        <div className="flex items-center gap-1.5 px-1">
          {[
            { color: "#ffffff", label: "Crisp white" },
            { color: "#f8f5ec", label: "Warm cream" },
            { color: "#151a24", label: "Dark slate" },
          ].map((bg) => (
            <button
              key={bg.color}
              type="button"
              title={bg.label}
              onClick={() => setCanvasColor(bg.color)}
              style={{ backgroundColor: bg.color }}
              className={`h-6 w-6 rounded-full border border-slate-300 transition dark:border-white/20 ${
                canvasColor === bg.color ? "ring-2 ring-blue-600" : ""
              }`}
            />
          ))}
        </div>

        <span className="mx-1 hidden h-5 w-px bg-slate-200 dark:bg-white/10 sm:inline-block" />

        {/* Undo, Redo, Delete Selected & Clear */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={elements.length === 0}
            title="Undo (Ctrl+Z)"
            className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-white/10"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="Redo (Ctrl+Shift+Z)"
            className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-white/10"
          >
            Redo
          </button>
          {selectedId && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="rounded-full bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white dark:bg-rose-500/10 dark:text-rose-400"
            >
              Remove
            </button>
          )}
          <button
            type="button"
            onClick={handleClearCanvas}
            className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}

export default DrawingCanvas;