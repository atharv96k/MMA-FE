import {afterEach, describe, expect, it} from "vitest";
import {cleanup, fireEvent, render} from "@testing-library/react";
import {AppContext} from "../context/AppContext.jsx";
import ProfileAvatar from "./ProfileAvatar.jsx";

describe("ProfileAvatar", () => {
    afterEach(cleanup);

    it("shows a user icon when the profile image fails to load", () => {
        const {container} = render(
            <AppContext.Provider value={{user: {profileImageUrl: "/broken-profile-image.png"}}}>
                <ProfileAvatar />
            </AppContext.Provider>
        );

        const image = container.querySelector("img");
        expect(image).not.toBeNull();
        fireEvent.error(image);

        expect(container.querySelector("img")).toBeNull();
        expect(container.querySelector("svg")).not.toBeNull();
    });

    it("shows the user icon when no profile image is provided", () => {
        const {container} = render(
            <AppContext.Provider value={{user: null}}>
                <ProfileAvatar />
            </AppContext.Provider>
        );

        expect(container.querySelector("img")).toBeNull();
        expect(container.querySelector("svg")).not.toBeNull();
    });

    it("requests a high-quality Cloudinary avatar without upscaling small originals", () => {
        const sourceUrl = "https://res.cloudinary.com/demo/image/upload/v123/avatar.jpg";
        const {container} = render(
            <AppContext.Provider value={{user: {profileImageUrl: sourceUrl}}}>
                <ProfileAvatar />
            </AppContext.Provider>
        );

        expect(container.querySelector("img").getAttribute("src")).toBe(
            "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto:best,w_256,c_limit/v123/avatar.jpg"
        );
    });
});
