import { fireEvent, render, screen } from '@testing-library/react';
import { BookOpen } from 'lucide-react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  Button,
  Checkbox,
  ChoiceChip,
  ConfirmDialog,
  EmptyState,
  Input,
  LinkButton,
  ProgressBar,
  Select,
  Sheet,
  StatusPill,
  Tabs,
  TickCell,
  Toast,
} from './index';

describe('UI kit components', () => {
  it('renders Button and handles clicks', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save plan</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Save plan' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('toggles Checkbox and applies accessible label', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Read chapter 1" checked={false} onChange={onChange} />);
    const checkbox = screen.getByRole('checkbox', { name: 'Read chapter 1' });
    fireEvent.click(checkbox);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('associates Input and Select labels and error messages', () => {
    render(
      <>
        <Input label="Title" error="Required" />
        <Select
          label="Status"
          options={[
            { value: 'todo', label: 'Todo' },
            { value: 'active', label: 'Active' },
          ]}
        />
      </>,
    );

    const input = screen.getByLabelText('Title');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(screen.getByLabelText('Status')).toBeInTheDocument();
  });

  it('switches Tabs and renders ProgressBar and StatusPill', () => {
    const onChange = vi.fn();
    render(
      <>
        <Tabs
          ariaLabel="Filter"
          value="all"
          onChange={onChange}
          items={[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active' },
          ]}
        />
        <ProgressBar value={2} max={4} label="Done" />
        <StatusPill status="active" />
      </>,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Active' }));
    expect(onChange).toHaveBeenCalledWith('active');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
    expect(screen.getByText('Active', { selector: 'span' })).toBeInTheDocument();
  });

  it('opens and closes Sheet and ConfirmDialog via Escape or button', () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
      <>
        <Sheet open onClose={onClose} title="Edit item">
          <p>Body</p>
        </Sheet>
        <ConfirmDialog
          open
          onClose={onClose}
          onConfirm={onConfirm}
          title="Delete?"
          message="Are you sure?"
          confirmLabel="Delete"
          danger
        />
      </>,
    );

    expect(screen.getAllByRole('dialog')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('renders EmptyState and dismissible Toast', () => {
    const onAction = vi.fn();
    const onDismiss = vi.fn();
    render(
      <>
        <EmptyState
          icon={BookOpen}
          message="No tasks yet."
          actionLabel="Plan tomorrow"
          onAction={onAction}
        />
        <Toast
          message="Saved"
          tone="success"
          actionLabel="Undo"
          onAction={onAction}
          onDismiss={onDismiss}
        />
      </>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Plan tomorrow' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onAction).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders LinkButton, ChoiceChip, TickCell, and locks body scroll on open Sheet', () => {
    const onSelect = vi.fn();
    const onTick = vi.fn();
    const { unmount } = render(
      <MemoryRouter>
        <LinkButton to="/plan">Open plan</LinkButton>
        <ChoiceChip selected onClick={onSelect}>
          Active
        </ChoiceChip>
        <TickCell checked label="Habit 1" onClick={onTick} />
        <Sheet open onClose={vi.fn()} title="Scroll lock">
          <p>Content</p>
        </Sheet>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Open plan' })).toHaveAttribute('href', '/plan');
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.click(screen.getByRole('button', { name: 'Active' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Habit 1' }));
    expect(onTick).toHaveBeenCalledTimes(1);

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('toggles Accordion expanded state and panel visibility', () => {
    const onToggle = vi.fn();
    render(
      <Accordion id="demo" title="Demo section" open={false} onToggle={onToggle}>
        <p>Inside accordion</p>
      </Accordion>,
    );

    const btn = screen.getByRole('button', { name: 'Demo section' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
