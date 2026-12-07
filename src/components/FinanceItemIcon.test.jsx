import {afterEach, describe, expect, it} from "vitest";
import {cleanup, fireEvent, render} from "@testing-library/react";
import FinanceItemIcon from "./FinanceItemIcon.jsx";

describe("FinanceItemIcon", () => {
    afterEach(cleanup);

    it("uses a type-specific icon when the image source is missing", () => {
        const {container} = render(<FinanceItemIcon type="income" />);

        expect(container.querySelector("img")).toBeNull();
        expect(container.querySelector("svg.text-green-700")).not.toBeNull();
    });

    it("replaces a broken image with the expense icon", () => {
        const {container} = render(
            <FinanceItemIcon icon="/broken-category-icon.png" type="expense" />
        );

        fireEvent.error(container.querySelector("img"));

        expect(container.querySelector("img")).toBeNull();
        expect(container.querySelector("svg.text-red-700")).not.toBeNull();
    });
});
