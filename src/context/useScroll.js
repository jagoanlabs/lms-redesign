import { useContext } from "react";
import { ScrollContext } from "./ScrollContext";

const useScroll = () => {
    const context = useContext(ScrollContext);
    if (!context) {
        throw new Error("useScroll harus digunakan dalam ScrollProvider");
    }
    return context;
};

export default useScroll;
