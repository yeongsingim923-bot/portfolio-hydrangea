import "../css/components/Footer.css";
import { asset } from "../data/asset";

function Footer() {

    return(
        <footer className="footer">
            <div className="inner footer-inner">
                {/* 수면 */}
                <div className="footer-water">
                    <img
                        className="footer-floating"
                        src={asset("images/sections/contact/hydrangea-floating.png")}
                        alt=""
                    />
                </div>

                <div className="footer-bottom">
                    <p className="copyright">© 2026 KIM YEONG-SHIN</p>
                    <a href="#intro" className="back-to-top">BACK TO TOP <span aria-hidden="true">↑</span></a>
                </div>
            </div>
        </footer>
    )
}

export default Footer
