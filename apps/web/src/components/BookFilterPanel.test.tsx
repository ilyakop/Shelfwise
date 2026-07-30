import { act, fireEvent, render, screen } from '@testing-library/react';
import { BookFilterPanel, type FilterDraft } from './BookFilterPanel';

const initialFilters: FilterDraft = {
  query: '',
  genres: [],
  minRating: 0,
  maxRating: 5,
  sortBy: 'title',
  sortDir: 'asc',
};

describe('BookFilterPanel', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('does not notify onChange until the debounce delay elapses after typing', () => {
    const onChange = jest.fn();
    render(<BookFilterPanel initialFilters={initialFilters} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Search books'), { target: { value: 'dune' } });
    expect(onChange).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(300));

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ query: 'dune' }));
  });

  it('notifies onChange immediately (no debounce) when a genre checkbox is toggled', () => {
    const onChange = jest.fn();
    render(<BookFilterPanel initialFilters={initialFilters} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText('Fantasy'));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ genres: ['Fantasy'], query: '' }),
    );
  });

  it('combines a pending search term with a genre selection into a single callback shape', () => {
    const onChange = jest.fn();
    render(<BookFilterPanel initialFilters={initialFilters} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Search books'), { target: { value: 'dune' } });
    fireEvent.click(screen.getByLabelText('Science Fiction'));

    act(() => jest.advanceTimersByTime(300));

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ query: 'dune', genres: ['Science Fiction'] }),
    );
  });

  it('keeps minRating from exceeding maxRating regardless of which handle moved', () => {
    const onChange = jest.fn();
    render(<BookFilterPanel initialFilters={initialFilters} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText(/Min rating/), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText(/Max rating/), { target: { value: '2' } });

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ minRating: 2, maxRating: 4 }),
    );
  });

  it('clears every field back to its default when Reset filters is clicked', () => {
    const onChange = jest.fn();
    render(
      <BookFilterPanel
        initialFilters={{ ...initialFilters, genres: ['Fantasy'], minRating: 2 }}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByText('Reset filters'));
    act(() => jest.advanceTimersByTime(300));

    expect(onChange).toHaveBeenLastCalledWith(initialFilters);
  });
});
