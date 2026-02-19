
// Math Helper: Distance from point P to segment AB
export function getDistanceToSegment(p: { x: number, y: number }, a: { x: number, y: number }, b: { x: number, y: number }) {
    const l2 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
    if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
    let t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (a.x + t * (b.x - a.x)), p.y - (a.y + t * (b.y - a.y)));
}

// Math Helper: Generate Smooth Path with Rounded Corners
export function generateSmoothPath(points: { x: number, y: number }[], radius: number) {
    if (points.length < 3) {
        // Simple straight line if no waypoints
        return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
    }

    let d = `M ${points[0].x} ${points[0].y}`;

    for (let i = 1; i < points.length - 1; i++) {
        const p0 = points[i - 1]; // Previous
        const p1 = points[i];     // Current (Corner)
        const p2 = points[i + 1]; // Next

        // Vectors
        const v1 = { x: p1.x - p0.x, y: p1.y - p0.y };
        const v2 = { x: p2.x - p1.x, y: p2.y - p1.y };

        // Segment lengths
        const len1 = Math.hypot(v1.x, v1.y);
        const len2 = Math.hypot(v2.x, v2.y);

        // Ensure radius isn't larger than half of the shortest segment connected to this corner
        const r = Math.min(radius, len1 / 2, len2 / 2);

        // Normalized vectors (Unit vectors)
        const u1 = { x: v1.x / len1, y: v1.y / len1 };
        const u2 = { x: v2.x / len2, y: v2.y / len2 };

        // Calculate start and end of the curve
        const qStart = { x: p1.x - u1.x * r, y: p1.y - u1.y * r };
        const qEnd = { x: p1.x + u2.x * r, y: p1.y + u2.y * r };

        // Draw line to start of curve, then Quadratic Bezier to end of curve using p1 as control point
        d += ` L ${qStart.x} ${qStart.y} Q ${p1.x} ${p1.y} ${qEnd.x} ${qEnd.y}`;
    }

    // Line to the final point
    d += ` L ${points[points.length - 1].x} ${points[points.length - 1].y}`;

    return d;
}

// --- SNAPPING LOGIC ---
export const applySnapping = (val: number, others: number[], threshold: number): number => {
    for (const other of others) {
        if (Math.abs(val - other) < threshold) return other;
    }
    return val;
};

// Helper: Screen to World
export const toWorld = (sx: number, sy: number, transform: { x: number; y: number; k: number }) => ({
    x: (sx - transform.x) / transform.k,
    y: (sy - transform.y) / transform.k
});
