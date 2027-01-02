"use client";

import { useEffect, useRef, useState } from "react";
import type { KonvaEventObject } from "konva/lib/Node";
import type Konva from "konva";
import {Circle, Group, Rect, Layer, Line, Stage, Text, Transformer} from "react-konva";
import { FURNITURE } from "@/lib/plan/furniture";
import { DEFAULT_WALL_THICKNESS, type Plan, type PlanItem } from "@/lib/plan/types";
import { overlappingItemIds, roomAreaM2, totalAreaM2, type Point } from "@/lib/plan/geometry";
import { proposeVersion, savePlan } from "@/app/(app)/projects/actions";



//1px = 1cm
const WIDTH = 900;
const HEIGHT = 600;
const GRID = 20;

const snap = (value: number) => Math.round(value / GRID) * GRID;


// Функция для создания пустого плана
type Props = { projectId: string; initialPlan: Plan; mode: "owner" | "designer" };

export default function PlanEditor({ projectId, initialPlan, mode }: Props) {
    const [plan, setPlan] = useState(initialPlan);
    const [status, setStatus] = useState("");
    const [note, setNote] = useState("");
    const [start, setStart] = useState<Point | null>(null); // Точка начала линии
    const [mouse, setMouse] = useState<Point | null>(null); // Точка, где находится мышь
    const [chain, setChain] = useState<Point[]>([]); // точки текущего контура
    const [selectedId, setSelectedId] = useState<string | null>(null); // какой предмет выделен
    const trRef = useRef<Konva.Transformer>(null); // ссылка на рамку с ручками

    useEffect(() => { // нажатия клавиши Escape = нет работы
        const onKey = (e: KeyboardEvent) => {
             if (e.key === "Escape") {
                setStart(null);
                setChain([]);
            }
        };

        window.addEventListener("keydown", onKey);

        return () => {
            window.removeEventListener("keydown", onKey);
        };}, 
    []);

     // Удаление выделенного предмета клавишей Delete
     useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Delete" && selectedId) {
                setPlan((p) => ({ ...p, items: p.items.filter((it) => it.id !== selectedId) }));
                setSelectedId(null);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [selectedId]);


    // Показать рамку с ручками вокруг выделенного предмета
    useEffect(() => {
        const tr = trRef.current;
        if (!tr) return;
        const node = selectedId ? tr.getStage()?.findOne("#" + selectedId) : undefined;
        tr.nodes(node ? [node] : []);
    }, [selectedId, plan]);

    function pointAt ( e: KonvaEventObject<MouseEvent>): Point | null {
    const p = e.target.getStage()?.getPointerPosition();
    return p ? { x: snap(p.x), y: snap(p.y) } : null;
    }

    // Добавление стены между двумя точками
    function withWall(base: Plan, from: Point, to: Point): Plan {
        const nodes = [...base.nodes];
        const nodeld = (p: Point) => {
            const found = nodes.find((n) => n.x === p.x && n.y === p.y);
            if (found) return found.id;
            const id = crypto.randomUUID();
            nodes.push({ id, x: p.x, y: p.y });
            return id;
        };
        const a = nodeld(from);
        const b = nodeld(to);
        const exists = base.walls.some(
            (w) => (w.a === a && w.b === b) || (w.a === b && w.b === a),
        );
        if (exists) return { ...base, nodes }; // стена уже есть: новую не добавляем
        const wall = { id: crypto.randomUUID(), a, b, thickness: DEFAULT_WALL_THICKNESS };
        return { ...base, nodes, walls: [...base.walls, wall] };
    };

    function handleMouseDown(e: KonvaEventObject<MouseEvent>) {
        if (e.target !== e.target.getStage()) return; // клик по мебели, а не по пустому полю
         setSelectedId(null);
        const p = pointAt(e);
        if (!p) return;
        // первый клик: начинаем новый контур
        if (!start) {
            setStart(p);
            setChain([p]);
            return;
        }
        if (start.x === p.x && start.y === p.y) return;
        let next = withWall(plan, start, p);
        // клик в первую точку контура: контур замкнут, делаем комнату
        const first = chain[0];
        if (chain.length >= 3 && p.x === first.x && p.y === first.y) {
            const nodeIds = chain.map((c) => next.nodes.find((n) => n.x === c.x && n.y === c.y)!.id,);
            const room = {
                id: crypto.randomUUID(),
                name: `Кімната ${next.rooms.length + 1}`,
                nodeIds,
            };

            next = { ...next, rooms: [...next.rooms, room] };
            setPlan(next);
            setStart(null); // контур закончен, перестаём чертить
            setChain([]);
            return;
        }
        setPlan(next);
        setStart(p);
        setChain([...chain, p]);
    }

     
    // Добавить предмет мебели в центр поля
     function addItem(type: string) {
        const f = FURNITURE.find((x) => x.type === type);
        if (!f) return;
        const item = {
            id: crypto.randomUUID(),
            type: f.type,
            x: snap(WIDTH / 2),
            y: snap(HEIGHT / 2),
            width: f.width,
            depth: f.depth,
            rotation: 0,
            color: f.color,
        };

        setPlan({ ...plan, items: [...plan.items, item] });
    }
    
    // Запомнить новое место предмета после перетаскивания
    function moveItem(id: string, x: number, y: number) {
        setPlan({...plan, items: plan.items.map((it) => (it.id === id ? { ...it, x, y } : it)),
        });
    }

      // Изменить любые поля предмета (размер, поворот, место)
    function updateItem(id: string, patch: Partial<PlanItem>) {
        setPlan({ ...plan, items: plan.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) });
    }

    const nodeByld = new Map(plan.nodes.map((n) => [n.id, n])); // Создание карты для быстрого доступа к узлам по их идентификаторам
    const overlaps = overlappingItemIds(plan.items);
    const length = start && mouse ? Math.hypot(mouse.x - start.x, mouse.y - start.y) : 0; // Вычисление длины линии между точкой начала и текущей позицией мыши

    async function handleSave() {
        setStatus("Збереження...");
        const ok = await savePlan(projectId, plan);
        setStatus(ok ? "Збережено" : "Не вдалося зберегти");
    }

    async function handlePropose() {      
        setStatus("Надсилання...");     
        const ok = await proposeVersion(projectId, plan, note);      
        setStatus(ok ? "Версію надіслано клієнту" : "Не вдалося надіслати версію");      
        if (ok) setNote("");  
    }
    
return (
        <div>{mode === "owner" ? (<button onClick={handleSave}>Зберегти</button>) : (               
            <>                    
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Коментар до версії" maxLength={500} />                   
            <button onClick={handlePropose}>Запропонувати версію</button>                
            </>           
            )}{" "} {status}
            <p>Клацніть, щоб почати стіну, і ще раз, щоб завершити. Esc завершує креслення.</p>
            <p>Загальна площа: {totalAreaM2(plan).toFixed(1)} м²</p>
            {overlaps.size > 0 && <p style={{color: "#dc2626"}} > Деякі меблі перетинаються </p>}
            <p>Меблі:{" "} {FURNITURE.map((f) => (
                    <button key={f.type} onClick={() => addItem(f.type)}> 
                    + {f.name} </button>
                ))}
            </p>
            <Stage width={WIDTH} height={HEIGHT} onClick={handleMouseDown} onMouseMove={(e) => setMouse(pointAt(e))} 
            style={{ border: "1px solid #ccc", width: WIDTH }}>
                <Layer listening={false}>
                    {Array.from({ length: WIDTH / GRID + 1 }, (_, i) => (
                        <Line key={`v${i}`} points={[i * GRID, 0, i * GRID, HEIGHT]} stroke="#eee" />
                    ))}
                    {Array.from({ length: HEIGHT / GRID + 1 }, (_, i) => (
                        <Line key={`h${i}`} points={[0, i * GRID, WIDTH, i * GRID]} stroke="#eee" />
                    ))}
                </Layer>
                <Layer listening={false}>
                     {plan.rooms.map((r) => {
                        const pts = r.nodeIds.map((id) => nodeByld.get(id)) .filter((n) => n !== undefined);
                        if (pts.length < 3) return null;
                        const cx = pts.reduce((sum, p) => sum + p.x, 0) / pts.length;
                        const cy = pts.reduce((sum, p) => sum + p.y, 0) / pts.length;
                        return (
                            <Group key={r.id}>
                                <Line points={pts.flatMap((p) => [p.x, p.y])} closed fill="#f3ede4" />
                                <Text
                                    x={cx - 60}
                                    y={cy - 14}
                                    width={120}
                                    align="center"
                                    fontSize={14}
                                    text={`${r.name}\n${roomAreaM2(plan, r.id).toFixed(1)} м²`}/>
                            </Group>
                        );
                    })}
                    {plan.walls.map((w) => {
                        const a = nodeByld.get(w.a);
                        const b = nodeByld.get(w.b);
                        if (!a || !b) return null;
                        return (
                            <Line key={w.id} points={[a.x, a.y, b.x, b.y]} stroke="#333" strokeWidth={w.thickness} lineCap="round"/>
                        );
                    })}
                    {start && mouse && (
                        <>
                            <Line points={[start.x, start.y, mouse.x, mouse.y]} stroke="#3b82f6" 
                            strokeWidth={DEFAULT_WALL_THICKNESS} opacity={0.5} lineCap="round" />
                            <Text x={mouse.x + 12} y={mouse.y + 12} text={`${Math.round(length)} см`} fontSize={14} />
                        </>
                    )} 
                    {chain.length >= 3 && ( <Circle x={chain[0].x} y={chain[0].y} radius={8} stroke="#16a34a" strokeWidth={2} />
                    )}
                    {mouse && <Circle x={mouse.x} y={mouse.y} radius={4} fill="#3b82f6" />}
                </Layer>
                <Layer>
                    {plan.items.map((it) => ( <Group key={it.id} x={it.x} y={it.y} rotation={it.rotation} id={it.id} onClick={() => setSelectedId(it.id)} onTransformEnd={(e) => {
                                    const node = e.target;
                                    const width = Math.max(10, Math.round(it.width * node.scaleX()));
                                    const depth = Math.max(10, Math.round(it.depth * node.scaleY()));
                                    node.scaleX(1);
                                    node.scaleY(1);
                                    updateItem(it.id, {width, depth, rotation: Math.round(node.rotation()), x: Math.round(node.x()), y: Math.round(node.y()), });
                                 }}
                                draggable onDragEnd={(e) => {
                                const x = snap(e.target.x());
                                const y = snap(e.target.y());
                                e.target.position({ x, y });
                                moveItem(it.id, x, y);
                            }}>
                            <Rect x={-it.width / 2} y={-it.depth / 2} width={it.width} height={it.depth} fill={overlaps.has(it.id)? "#fca5a5":(it.color?? "#ddd")} stroke={it.id === selectedId ? "#2563eb" : "#555"}
                            strokeWidth={1} />
                            <Text x={-it.width / 2} y={-7} width={it.width} align="center" fontSize={12} text={FURNITURE.find((f) => f.type === it.type)?.name ?? it.type}
                            />
                        </Group>
                    ))}
                    <Transformer ref={trRef} rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]} flipEnabled={false}/>
                </Layer>
            </Stage>
        </div>
    );
}
