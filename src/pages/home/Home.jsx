import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FadeLoader } from "react-spinners";
import Footer from "../../components/footer/Footer";
import Header from "../../components/header/Header";
import Headerr from "../../components/headerr/Headerr";
import Mobile from "../../components/mobile/Mobile";
import Silider from "../../components/silider/Silider";
import Headerbottom from "../../components/bottomheader/Headerbottom";
import Card from "../card/Card";
import styles from "./home.module.css";

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();

    const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch("https://68a1b26f6f8c17b8f5da7d81.mockapi.io/shop");
                setProducts(shuffle(await res.json()));
            } catch (err) { console.error(err); }
            finally { setLoading(false); }
        })();
    }, []);

    const query = new URLSearchParams(location.search).get("search")?.toLowerCase() || "";
    const filtered = query ? products.filter((p) => p.name.toLowerCase().includes(query)) : products;
    const [top, bottom] = [shuffle(filtered).slice(0, 10), shuffle(filtered).slice(10, 25)];

    const categories = [
        { path: "/men", img: "./a.jpg", label: "Erkaklar kiyimi" },
        { path: "/women", img: "./b.webp", label: "Ayollar kiyimi" },
        { path: "/kids", img: "./c.webp", label: "Bolalar kiyimlari" },
    ];

    const render = (items) => items.map((p) =>
        <Card key={p.id} id={p.id} title={p.name} price={`${p.narx} so'm`} image={p.img} />
    );

    return (
        <div>
            <Headerr className={styles.headerr} />
            <Header />
            <hr />
            <Headerbottom />
            <Silider />

            <div className={styles.container}>
                <div className={styles.katalog}>
                    {categories.map((c) => (
                        <div key={c.path} className={styles.card} onClick={() => navigate(c.path)}>
                            <div className={styles.katalog_img}><img src={c.img} alt={c.label} /></div>
                            <p>{c.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.container}>
                <h1 className={styles.h1} onClick={() => navigate("/all-products")} style={{ cursor: "pointer" }}>
                    Hammasi <i className="fa-solid fa-angle-right"></i>
                </h1>
            </div>

            <div className={styles.container}>
                {loading ? (
                    <div className={styles.loaderContainer}>
                        <FadeLoader loading color="#36d7b7" height={15} width={5} radius={2} margin={2} />
                    </div>
                ) : (
                    <>
                        <div className={styles.productsWrapper}>{render(top)}</div>
                        <div className={styles.box}>{render(bottom)}</div>
                    </>
                )}
            </div>

            <Mobile className={styles.a} />
            <Footer />
        </div>
    );
};

export default Home;
