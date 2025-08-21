import { useState } from 'react';
import Mobile from '../../components/mobile/Mobile';
import styles from './profil.module.css';
import { Link } from 'react-router-dom';

function Profil() {

    const [avatar, setAvatar] = useState(
        "https://i.pinimg.com/originals/b7/5b/29/b75b29441bbd967deda4365441497221.png"
    );
    const [darkMode, setDarkMode] = useState(false);
    const [language, setLanguage] = useState("uz");

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatar(URL.createObjectURL(file));
        }
    };

    const toggleDarkMode = () => {
        setDarkMode(!darkMode);
        document.body.classList.toggle("dark-mode"); // umumiy body uchun
    };

    const handleLanguageChange = (e) => {
        setLanguage(e.target.value);
        console.log("Tanlangan til:", e.target.value);
    };

    return (
        <div className={`${styles.profil} ${darkMode ? styles.dark : ""}`}>
            <div className={`${styles.container} ${darkMode ? styles.dark : ""}`}>

                <header className={styles.header}>
                    <a href="/" className={styles.backBtn}>←</a>
                    <h1 className={styles.title}>Mening Profilim</h1>
                </header>

                <div className={styles.profileCard}>
                    <div className={styles.avatarWrapper}>
                        <label htmlFor="avatarUpload" className={styles.avatarLabel}>
                            <img
                                src={avatar}
                                alt="Profil rasmi"
                                className={styles.avatar}
                            />
                            <span className={styles.uploadText}>📷</span>
                        </label>
                        <input
                            type="file"
                            id="avatarUpload"
                            accept="image/*"
                            onChange={handleImageChange}
                            className={styles.fileInput}
                        />
                    </div>
                    <h2 className={styles.name}>User</h2>
                    <p className={styles.status}>Do‘kon a'zosi • Premium</p>
                </div>

                <div className={styles.menu}>
                    <Link to="/buyurtmalar" className={styles.menuItem}>📦 Buyurtmalarim</Link>

                    <Link to="/manzil" className={styles.menuItem}>📍 Manzillarim</Link>
                    <button className={styles.menuItem}>⚙️ Hisob sozlamalari</button>

                    <Link to={"/tolovusul"} className={styles.menuItem}>💳 To'lov usullari</Link>
                    <div className={styles.menuItem}>
                        🌍 Til tanlash:
                        <select value={language} onChange={handleLanguageChange} className={styles.select}>
                            <option value="uz">O‘zbekcha</option>
                            <option value="ru">Русский</option>
                            <option value="en">English</option>
                        </select>
                    </div>


                    <div className={styles.menuItem}>
                        🌓 Dark Mode
                        <label className={styles.switch}>
                            <input type="checkbox" checked={darkMode} onChange={toggleDarkMode} />
                            <span className={styles.slider}></span>
                        </label>
                    </div>


                    <button className={styles.menuItem}>📞 Support</button>

                    <button className={`${styles.menuItem} ${styles.logout}`}>🚪 Chiqish</button>
                </div>

                <Mobile />
            </div>
        </div>
    );
}

export default Profil;
