import { createBrowserRouter } from "react-router";
import Root, { Storefront } from "./Layout";
import Home, { Houses, Maintenance } from "./Home";

const catalog = () => import("./Catalog");
const admin = () => import("./Admin");
const guides = () => import("./Foundations");
const detail = { Component: () => catalog().then((m) => m.Detail) };

export const router = createBrowserRouter([
  {
    Component: Root,
    children: [
      {
        Component: Storefront,
        children: [
          { index: true, Component: Home, handle: "P1 Home" },
          {
            path: "catalog",
            lazy: { Component: () => catalog().then((m) => m.default) },
            handle: "P2 Catalog",
          },
          { path: "perfume/:ref", lazy: detail, handle: "P3 Detail" },
          { path: "brands", Component: Houses, handle: "P4 Houses" },
          {
            path: "foundations",
            lazy: { Component: () => guides().then((m) => m.default) },
            handle: "DS Foundations",
          },
          {
            path: "motion",
            lazy: { Component: () => guides().then((m) => m.MotionSheet) },
            handle: "Motion",
          },
          { path: "*", lazy: detail, handle: "P3 Detail" },
        ],
      },
      { path: "maintenance", Component: Maintenance, handle: "P5 Maintenance" },
      {
        path: "admin",
        lazy: { Component: () => admin().then((m) => m.Login) },
        handle: "A1 Admin Login",
      },
      {
        path: "admin",
        lazy: { Component: () => admin().then((m) => m.default) },
        children: [
          {
            path: "overview",
            lazy: { Component: () => admin().then((m) => m.Overview) },
            handle: "A2 Admin Overview",
          },
          {
            path: "perfumes",
            lazy: { Component: () => admin().then((m) => m.Perfumes) },
            handle: "A3 Perfumes",
          },
          {
            path: "perfumes/:ref",
            lazy: { Component: () => admin().then((m) => m.PerfumeForm) },
            handle: "A4 Perfume Form",
          },
          {
            path: "brands",
            lazy: { Component: () => admin().then((m) => m.Brands) },
            handle: "A5 Brands",
          },
          {
            path: "activity",
            lazy: { Component: () => admin().then((m) => m.Activity) },
            handle: "A6 Activity",
          },
        ],
      },
    ],
  },
]);
