import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Toggle from 'react-toggle';
import Input from './Input';

const { __ } = wp.i18n;

// Table rows ignore CSS transform; apply the same translate to each cell instead.
const restrictToVerticalAxis = ({ transform }) => ({
    ...transform,
    x: 0,
});

// Server-computed (awdp_free_rule_state): [badge text, tooltip].
export const RULE_STATE_LABELS = {
    running: [__('Running', 'aco-woo-dynamic-pricing'), __('Applies to carts now.', 'aco-woo-dynamic-pricing')],
    scheduled: [__('Scheduled', 'aco-woo-dynamic-pricing'), __('Starts later (see the schedule).', 'aco-woo-dynamic-pricing')],
    expired: [__('Expired', 'aco-woo-dynamic-pricing'), __('Every schedule has ended.', 'aco-woo-dynamic-pricing')],
    disabled: [__('Disabled', 'aco-woo-dynamic-pricing'), __('Switched off.', 'aco-woo-dynamic-pricing')],
    incomplete: [__('Incomplete', 'aco-woo-dynamic-pricing'), __('No discount value or schedule: open the rule to finish it.', 'aco-woo-dynamic-pricing')],
    pro: [__('Not applied', 'aco-woo-dynamic-pricing'), __('This discount type is not available in this version.', 'aco-woo-dynamic-pricing')],
};

const RuleRow = ({ item, status, action, duplicate, statusChange, inputChange, dragHandleProps, rowRef, cellStyle, isDragging }) => (
    <tr ref={rowRef} className={isDragging ? 'awdpTableRow is-dragging' : 'awdpTableRow'}>
        <td className="micro" style={cellStyle}>
            <Input
                inputType="checkbox"
                name="wdp_id"
                value={item.discount_id}
                checked={item.checkbox ? 'checked' : ''}
                handleChange={(data) => inputChange(data, item.order_index)}
            />
        </td>
        <td className="large" style={cellStyle}>
            <Link title={__('Edit', 'aco-woo-dynamic-pricing')} to={'/rule/' + item.discount_id}>
                {item.discount_title !== '' ? item.discount_title : __('Pricing Rule', 'aco-woo-dynamic-pricing')}
            </Link>
        </td>
        <td className="xlarge" style={cellStyle}>{item.discount_type !== '' ? item.discount_type_name : '-'}</td>
        <td className="awdp_center_text micro" style={cellStyle}>{item.discount_value !== '' ? item.discount_value : '-'}</td>
        <td className="awdp_center_text tiny" style={cellStyle}>{item.discount_priority !== '' ? item.discount_priority : '-'}</td>
        <td className="awdp_center_text large" style={cellStyle}>
            {item.discount_schedule !== '' ? item.discount_schedule : '-'}
            {item.discount_state && RULE_STATE_LABELS[item.discount_state] ? (
                <small className={'awdp_rule_state awdp_rule_state--' + item.discount_state} title={RULE_STATE_LABELS[item.discount_state][1]}>
                    {RULE_STATE_LABELS[item.discount_state][0]}
                </small>
            ) : null}
        </td>
        <td className="awdp_center_text xsmall" style={cellStyle}>
            <Toggle
                name="status"
                icons={false}
                value={status ? 'true' : 'false'}
                checked={status}
                onChange={(data) => statusChange(data, item.discount_id)}
            />
        </td>
        <td className="awdp_center_text awdp-col-actions" style={cellStyle}>
            <div className="awdp_row_actions">
                <Link className="awdp_action_link" title={__('Edit', 'aco-woo-dynamic-pricing')} to={'/rule/' + item.discount_id}>
                    <span className="awdp_edit_rule" aria-hidden="true" />
                </Link>
                <Link
                    className="awdp_action_link"
                    title={__('Duplicate', 'aco-woo-dynamic-pricing')}
                    to="#"
                    onClick={(e) => { e.preventDefault(); duplicate(item.discount_id, item.discount_title); }}
                >
                    <span className="awdp_dupe_rule" aria-hidden="true" />
                </Link>
                <Link
                    className="awdp_action_link"
                    title={__('Delete', 'aco-woo-dynamic-pricing')}
                    to="#"
                    onClick={(e) => { e.preventDefault(); action(item.discount_id, item.discount_title); }}
                >
                    <span className="awdp_delete_rule" aria-hidden="true" />
                </Link>
            </div>
        </td>
        <td className="awdp-col-drag" style={cellStyle}>
            <span
                className={item.disableDrag ? 'awdp_draggable is-disabled' : 'awdp_draggable'}
                {...(item.disableDrag ? {} : dragHandleProps)}
                aria-label={__('Drag to reorder', 'aco-woo-dynamic-pricing')}
                aria-disabled={item.disableDrag ? 'true' : 'false'}
                role="button"
                tabIndex={item.disableDrag ? -1 : 0}
            />
        </td>
    </tr>
);

const SortableRuleRow = ({ id, ...props }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id,
        disabled: !!props.item.disableDrag,
    });

    const cellStyle = {
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 2 : undefined,
        position: isDragging ? 'relative' : undefined,
        opacity: isDragging ? 0.85 : undefined,
    };

    return (
        <RuleRow
            {...props}
            rowRef={setNodeRef}
            cellStyle={cellStyle}
            isDragging={isDragging}
            dragHandleProps={{ ...attributes, ...listeners }}
        />
    );
};

const SortableRulesBody = ({ items, onSortEnd, action, duplicate, statusChange, inputChange, headContent }) => {
    const [activeId, setActiveId] = useState(null);
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragStart = (event) => {
        setActiveId(event.active.id);
    };

    const handleDragCancel = () => {
        setActiveId(null);
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveId(null);
        if (!over || active.id === over.id) {
            return;
        }

        const oldIndex = items.findIndex((item) => String(item.discount_id) === String(active.id));
        const newIndex = items.findIndex((item) => String(item.discount_id) === String(over.id));

        if (oldIndex === -1 || newIndex === -1) {
            return;
        }

        onSortEnd({ oldIndex, newIndex });
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
        >
            <table className={activeId ? 'wp-list-table widefat fixed striped awdp-is-dragging' : 'wp-list-table widefat fixed striped'}>
                {headContent}
                <SortableContext
                    items={items.map((item) => String(item.discount_id))}
                    strategy={verticalListSortingStrategy}
                >
                    <tbody>
                        {items.map((item) => (
                            <SortableRuleRow
                                key={item.discount_id}
                                id={String(item.discount_id)}
                                item={item}
                                status={item.discount_status == 1}
                                action={action}
                                duplicate={duplicate}
                                statusChange={statusChange}
                                inputChange={inputChange}
                            />
                        ))}
                    </tbody>
                </SortableContext>
            </table>
        </DndContext>
    );
};

export default SortableRulesBody;
