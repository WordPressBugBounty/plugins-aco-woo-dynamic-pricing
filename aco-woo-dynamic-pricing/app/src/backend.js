import React from "react";
import "./sass/backend.scss";
import {
  HashRouter,
  Route,
  Routes,
  Link,
  useLocation,
} from 'react-router-dom';
import { createRoot } from "react-dom/client";
import Listing from "./listing";
import Details from "./details";
import ProductListing from "./product_listing";
import ProductDetail from "./product_detail";
import ProductSettings from "./settings";
import ProductHelp from "./help";
import AdminLayout from "./components/AdminLayout";

const { __ } = wp.i18n;

const RulesDetailActions = () => (
    <Link className="awdp-app__btn-secondary" to="/">
        {__('Back to Rules', 'aco-woo-dynamic-pricing')}
    </Link>
);

const ListsActions = () => (
    <Link className="awdp-app__btn-primary" to="/list/add">
        {__('Add New List', 'aco-woo-dynamic-pricing')}
    </Link>
);

const ListsDetailActions = () => (
    <Link className="awdp-app__btn-secondary" to="/">
        {__('Back to Lists', 'aco-woo-dynamic-pricing')}
    </Link>
);

const RulesShell = () => {
    const location = useLocation();
    const isDetail = location.pathname !== '/';

    return (
        <AdminLayout
            activePage="rules"
            title={__('Pricing Rules', 'aco-woo-dynamic-pricing')}
            actions={isDetail ? <RulesDetailActions /> : null}
        >
            <Routes>
                <Route index element={<Listing />} />
                <Route path="rule/:id" element={<Details />} />
            </Routes>
        </AdminLayout>
    );
};

const ListsShell = () => {
    const location = useLocation();
    const isDetail = location.pathname !== '/';

    return (
        <AdminLayout
            activePage="lists"
            title={__('Product Lists', 'aco-woo-dynamic-pricing')}
            actions={isDetail ? <ListsDetailActions /> : <ListsActions />}
        >
            <Routes>
                <Route index element={<ProductListing />} />
                <Route path="list/:id" element={<ProductDetail />} />
            </Routes>
        </AdminLayout>
    );
};

const Index = () => (
    <HashRouter>
        <RulesShell />
    </HashRouter>
);

const ProLists = () => (
    <HashRouter>
        <ListsShell />
    </HashRouter>
);

const ProSettings = () => (
    <HashRouter>
        <AdminLayout
            activePage="settings"
            title={__('Settings', 'aco-woo-dynamic-pricing')}
        >
            <Routes>
                <Route index element={<ProductSettings />} />
            </Routes>
        </AdminLayout>
    </HashRouter>
);

const ProHelp = () => (
    <HashRouter>
        <AdminLayout
            activePage="help"
            title={__('Help', 'aco-woo-dynamic-pricing')}
        >
            <Routes>
                <Route index element={<ProductHelp />} />
            </Routes>
        </AdminLayout>
    </HashRouter>
);

const mount = (id, element) => {
    const node = document.getElementById(id);
    if (node) {
        createRoot(node).render(element);
    }
};

mount('awdp_ui_root', <Index />);
mount('awdp_ui_lists', <ProLists />);
mount('awdp_ui_settings', <ProSettings />);
mount('awdp_ui_help', <ProHelp />);
