import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./manzil.module.css";
import { FaArrowLeft, FaSearch, FaLocationArrow, FaStar, FaTrash, FaCopy, FaCheck } from "react-icons/fa";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import Mobile from "../../components/mobile/Mobile";

// --- Marker icon fix for Vite + Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// --- Do'kon markazi (o'zgartirishingiz mumkin)
const SHOP_CENTER = { lat: 41.311081, lng: 69.240562 }; // Tashkent markazi

// Haversine masofa (km)
function distanceKm(a, b) {
    const R = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLon = ((b.lng - a.lng) * Math.PI) / 180;
    const lat1 = (a.lat * Math.PI) / 180;
    const lat2 = (b.lat * Math.PI) / 180;
    const sinDLat = Math.sin(dLat / 2);
    const sinDLon = Math.sin(dLon / 2);
    const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
    const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    return +(R * c).toFixed(2);
}

// Leaflet click listener component
function ClickPicker({ onPick }) {
    useMapEvents({
        click(e) {
            onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });
    return null;
}

export default function Manzil() {
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [coords, setCoords] = useState(null);
    const [address, setAddress] = useState("");
    const [note, setNote] = useState("");
    const [saved, setSaved] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("savedAddresses")) || [];
        } catch {
            return [];
        }
    });
    const [copied, setCopied] = useState(false);
    const [darkMap, setDarkMap] = useState(false);
    const typingRef = useRef(null);

    // Yetkazib berish narxi (masalan, 1km = 5000 so'm, minimal 15000)
    const { km, price } = useMemo(() => {
        if (!coords) return { km: 0, price: 0 };
        const d = distanceKm(SHOP_CENTER, coords);
        const perKm = 5000;
        const min = 15000;
        const p = Math.max(min, Math.round(d * perKm));
        return { km: d, price: p };
    }, [coords]);

    // Reverse geocoding (coords -> address)
    useEffect(() => {
        (async () => {
            if (!coords) return;
            try {
                const r = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}`
                );
                const j = await r.json();
                setAddress(j?.display_name || "");
            } catch {
                // ignore
            }
        })();
    }, [coords]);

    // Debounced search suggest (Nominatim)
    useEffect(() => {
        if (typingRef.current) clearTimeout(typingRef.current);
        if (!query || query.trim().length < 3) {
            setSuggestions([]);
            return;
        }
        typingRef.current = setTimeout(async () => {
            try {
                const r = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
                        query
                    )}`
                );
                const j = await r.json();
                setSuggestions(j.slice(0, 7));
            } catch {
                setSuggestions([]);
            }
        }, 300);
        return () => clearTimeout(typingRef.current);
    }, [query]);

    // Auto locate (GPS)
    const handleAutoLocate = () => {
        if (!("geolocation" in navigator)) return alert("Geolokatsiya qo‘llab-quvvatlanmaydi");
        navigator.geolocation.getCurrentPosition(
            (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            () => alert("Joylashuvni aniqlab bo‘lmadi")
        );
    };

    // Pick from suggestion
    const pickSuggestion = (s) => {
        setCoords({ lat: parseFloat(s.lat), lng: parseFloat(s.lon) });
        setAddress(s.display_name || "");
        setQuery("");
        setSuggestions([]);
    };

    // Save address
    const saveCurrent = () => {
        if (!address) return;
        const newItem = {
            id: Date.now(),
            address,
            coords,
            note,
        };
        const list = [newItem, ...saved].slice(0, 10);
        setSaved(list);
        localStorage.setItem("savedAddresses", JSON.stringify(list));
    };

    const removeSaved = (id) => {
        const list = saved.filter((x) => x.id !== id);
        setSaved(list);
        localStorage.setItem("savedAddresses", JSON.stringify(list));
    };

    const useSaved = (item) => {
        setCoords(item.coords);
        setAddress(item.address);
        setNote(item.note || "");
    };

    const copyAddr = async () => {
        if (!address) return;
        try {
            await navigator.clipboard.writeText(address);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
        } catch {
            alert("Nusxalashda xatolik!");
        }
    };

    const tileUrl = darkMap
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

    const tileAttr = darkMap
        ? '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>, © <a href="https://carto.com/attributions">CARTO</a>'
        : '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>';

    return (
        <div className={styles.wrap}>
            {/* Header */}
            <header className={styles.header}>
                <Link to="/" className={styles.back}>
                    <FaArrowLeft />
                </Link>
                <h1 className={styles.title}>Manzilni tanlang</h1>
                <div className={styles.headerRight}>
                    <label className={styles.toggle}>
                        <input
                            type="checkbox"
                            checked={darkMap}
                            onChange={(e) => setDarkMap(e.target.checked)}
                        />
                        <span>Dark map</span>
                    </label>
                </div>
            </header>

            {/* Layout */}
            <div className={styles.body}>
                {/* Left: Controls */}
                <aside className={styles.sidebar}>
                    <div className={styles.searchCard}>
                        <div className={styles.searchBox}>
                            <FaSearch className={styles.searchIcon} />
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Manzil qidirish (masalan: Chorsu, Shayxontohur)..."
                            />
                            <button
                                type="button"
                                className={styles.locateBtn}
                                onClick={handleAutoLocate}
                                title="Manzilimni aniqlash"
                            >
                                <FaLocationArrow />
                            </button>
                        </div>

                        {suggestions.length > 0 && (
                            <ul className={styles.suggestList}>
                                {suggestions.map((s) => (
                                    <li key={`${s.place_id}`}
                                        onClick={() => pickSuggestion(s)}
                                        className={styles.suggestItem}>
                                        {s.display_name}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className={styles.infoCard}>
                        <div className={styles.row}>
                            <span className={styles.label}>Tanlangan manzil:</span>
                            <button className={styles.copyBtn} onClick={copyAddr} disabled={!address}>
                                {copied ? <FaCheck /> : <FaCopy />} {copied ? "Nusxalandi" : "Nusxalash"}
                            </button>
                        </div>
                        <div className={styles.addressBox}>
                            {address ? address : "Xaritadan tanlang yoki qidiruvdan toping."}
                        </div>

                        <div className={styles.metrics}>
                            <div className={styles.metric}>
                                <span>Masofa (do‘kondan):</span>
                                <strong>{km} km</strong>
                            </div>
                            <div className={styles.metric}>
                                <span>Yetkazib berish narxi:</span>
                                <strong>{price.toLocaleString("uz-UZ")} so‘m</strong>
                            </div>
                        </div>

                        <textarea
                            className={styles.note}
                            placeholder="Kuryerga izoh (masalan: 3-podezd, 45-xonadon, qo‘ng‘iroq qilmang)"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            rows={3}
                        />

                        <button
                            className={styles.primaryBtn}
                            onClick={saveCurrent}
                            disabled={!address}
                            title="Sevimlilarga qo‘shish"
                        >
                            <FaStar /> Manzilni saqlash
                        </button>

                        <button
                            className={styles.confirmBtn}
                            disabled={!address}
                            onClick={() => alert("Manzil tasdiqlandi ✅")}
                        >
                            Manzilni tasdiqlash
                        </button>
                    </div>

                    <div className={styles.savedCard}>
                        <div className={styles.savedHeader}>
                            <h3>Saqlangan manzillar</h3>
                            {saved.length > 0 && (
                                <span className={styles.badge}>{saved.length}</span>
                            )}
                        </div>
                        {saved.length === 0 ? (
                            <p className={styles.muted}>Hozircha saqlangan manzil yo‘q.</p>
                        ) : (
                            <ul className={styles.savedList}>
                                {saved.map((it) => (
                                    <li key={it.id} className={styles.savedItem}>
                                        <button className={styles.savedMain} onClick={() => useSaved(it)}>
                                            <div className={styles.savedAddr}>{it.address}</div>
                                            {it.note && <div className={styles.savedNote}>{it.note}</div>}
                                        </button>
                                        <button
                                            className={styles.trash}
                                            onClick={() => removeSaved(it.id)}
                                            title="O‘chirish"
                                        >
                                            <FaTrash />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </aside>

                {/* Right: Map */}
                <section className={styles.mapWrap}>
                    <MapContainer
                        center={coords || SHOP_CENTER}
                        zoom={coords ? 14 : 12}
                        className={styles.map}
                    >
                        <TileLayer attribution={tileAttr} url={tileUrl} />
                        <ClickPicker onPick={setCoords} />
                        {coords && (
                            <Marker position={[coords.lat, coords.lng]}>
                                <Popup>
                                    Tanlangan joy<br />
                                    {address ? <small>{address}</small> : "Manzil aniqlanmoqda..."}
                                </Popup>
                            </Marker>
                        )}
                        {/* Do'kon markazi */}
                        <Marker position={[SHOP_CENTER.lat, SHOP_CENTER.lng]}>
                            <Popup>Do‘kon markazi</Popup>
                        </Marker>
                    </MapContainer>
                </section>
            </div>

            <Mobile />
        </div>
    );
}
