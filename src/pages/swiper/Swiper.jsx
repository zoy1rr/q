import { useEffect, useState } from "react";

function Slider() {
    const images = [
        "https://picsum.photos/id/1018/1000/600",
        "https://picsum.photos/id/1015/1000/600",
        "https://picsum.photos/id/1019/1000/600"
    ];

    const [index, setIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % images.length);
        }, 3000); // 3 sekundda almashadi
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="slider">
            <img src={images[index]} alt="slider" />
        </div>
    );
}

export default Slider;
