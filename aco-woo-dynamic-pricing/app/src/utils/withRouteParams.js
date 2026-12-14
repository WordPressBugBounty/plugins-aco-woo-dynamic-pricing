import React from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';

/**
 * Bridges React Router v6 hooks to the v4/v5 `match` prop used by legacy class components.
 */
const withRouteParams = (WrappedComponent) => {
    const WithRouteParams = (props) => {
        const params = useParams();
        const location = useLocation();
        const navigate = useNavigate();

        const match = { params: params || {} };
        const history = {
            push: (path) => navigate(path),
            replace: (path) => navigate(path, { replace: true }),
            goBack: () => navigate(-1),
        };

        return (
            <WrappedComponent
                {...props}
                match={match}
                location={location}
                history={history}
            />
        );
    };

    WithRouteParams.displayName = `WithRouteParams(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

    return WithRouteParams;
};

export default withRouteParams;
