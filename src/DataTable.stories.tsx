import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { DataTable as D, type DataTablePaginationExposes } from '@primereact/ui/datatable';

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: string;
};
const products: Product[] = Array.from({ length: 48 }, (_, i) => ({
  id: i + 1,
  name: `${['모니터', '키보드', '노트북', '마우스', '프린터', '헤드셋'][i % 6]} ${String(i + 1).padStart(2, '0')}`,
  category: ['사무기기', '주변기기', '컴퓨터'][i % 3],
  price: 39000 + i * 17000,
  stock: (i * 7) % 35,
  status: i % 5 === 0 ? '품절' : '판매중',
}));
const cols: { field: keyof Product; label: string; width: number }[] = [
  { field: 'id', label: '번호', width: 80 },
  { field: 'name', label: '상품명', width: 180 },
  { field: 'category', label: '분류', width: 140 },
  { field: 'price', label: '단가', width: 130 },
  { field: 'stock', label: '재고', width: 100 },
  { field: 'status', label: '상태', width: 120 },
];
const won = (v: number) => v.toLocaleString('ko-KR') + '원';
function display(row: Product, field: keyof Product) {
  return field === 'price' ? won(row.price) : String(row[field]);
}
function Intro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h2>{title}</h2>
      <p className="hint">{children}</p>
    </>
  );
}
function Action({
  children,
  onClick,
  disabled = false,
  primary = false,
}: {
  children: ReactNode;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={`action ${primary ? 'primary' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
type Options = {
  size: 'small' | 'large' | 'normal';
  showGridlines: boolean;
  stripedRows: boolean;
  sortable: boolean;
  pagination: boolean;
  scrollable: boolean;
  frozen: boolean;
  resize: boolean;
  selection: boolean;
  search: boolean;
};
type TableActions = {
  onSearch?: (query: string) => void;
  onSort?: (field: string, order: number) => void;
  onPage?: (page: number) => void;
  onSelect?: (keys: Record<string, boolean>) => void;
  onResize?: (columnIndex: number, delta: number) => void;
  onCellSave?: (change: { id: number; field: keyof Product; value: string | number }) => void;
  onCellCancel?: () => void;
  onAddRow?: (row: Product) => void;
  onDeleteRows?: (ids: number[]) => void;
  onStockChange?: (id: number, stock: number) => void;
};

type Appearance = Pick<Options, 'size' | 'showGridlines' | 'stripedRows'>;

function CatalogTable({
  size,
  showGridlines,
  stripedRows,
  sortable,
  pagination,
  scrollable,
  frozen,
  resize,
  selection,
  search,
  onSearch,
  onSort,
  onPage,
  onSelect,
  onResize,
}: Options & TableActions) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ field?: keyof Product; order: 0 | 1 | -1 }>({ order: 0 });

  function sortBy(field: keyof Product) {
    const order = sort.field !== field || sort.order === 0 ? 1 : sort.order === 1 ? -1 : 0;
    setSort({ field, order });
    onSort?.(field, order);
  }
  const [keys, setKeys] = useState<Record<string, boolean>>({});
  function searchFor(value: string) {
    setQuery(value);
    onSearch?.(value);
  }
  function selectRows(value: Record<string, boolean>) {
    setKeys(value);
    onSelect?.(value);
  }
  return (
    <>
      <Intro title="DataTable">
        정렬, 선택, 스크롤, 페이지 이동 등을 확인하세요. Controls에서 표시 옵션을 변경할 수 있습니다.
      </Intro>
      <D.Root
        data={products}
        dataKey="id"
        size={size === 'normal' ? undefined : size}
        showGridlines={showGridlines}
        stripedRows={stripedRows}
        sortField={sortable ? sort.field : undefined}
        sortOrder={sortable ? sort.order : 0}
        paginator={pagination}
        defaultRows={8}
        scrollable={scrollable || frozen}
        scrollHeight={scrollable ? '320px' : undefined}
        resizableColumns={resize}
        columnResizeMode="fit"
        onColumnResizeEnd={(event: { columnIndex: number; delta: number }) =>
          onResize?.(event.columnIndex, event.delta)
        }
        onPageChange={(event: { page: number }) => onPage?.(event.page + 1)}
        selectionMode={selection ? 'multiple' : undefined}
        selectionKeys={selection ? keys : undefined}
        onSelectionChange={(event: { value: Record<string, boolean> }) => selectRows(event.value)}
        globalFilter={search ? query : undefined}
        globalFilterFields={['name', 'category', 'status']}
      >
        {search && (
          <D.Header>
            <div className="toolbar">
              <input
                aria-label="전체 검색"
                placeholder="상품명, 분류, 상태 검색"
                value={query}
                onChange={(e) => searchFor(e.target.value)}
              />
              <Action onClick={() => searchFor('')}>초기화</Action>
            </div>
          </D.Header>
        )}
        {selection && (
          <div className="toolbar selected-info">
            선택: {Object.values(keys).filter(Boolean).length}건{' '}
            <Action onClick={() => selectRows({})}>선택 해제</Action>
          </div>
        )}
        <D.TableContainer style={{ maxWidth: frozen ? 660 : undefined }}>
          <D.Table role="grid" aria-label="상품 목록" style={{ minWidth: frozen ? 950 : 760 }}>
            <D.THead>
              <D.THeadRow>
                {cols.map((c, index) => (
                  <D.THeadCell
                    key={c.field}
                    frozen={frozen && c.field === 'id'}
                    aria-sort={
                      sortable && sort.field === c.field && sort.order
                        ? sort.order === 1
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                    style={{ minWidth: c.width }}
                  >
                    {sortable ? (
                      <button type="button" className="sort-button" onClick={() => sortBy(c.field)}>
                        {c.label}
                        {sort.field === c.field && sort.order !== 0 && (
                          <span aria-hidden="true">{sort.order === 1 ? ' ▲' : ' ▼'}</span>
                        )}
                      </button>
                    ) : (
                      c.label
                    )}
                    {resize && <D.ColumnResizer columnIndex={index} />}
                  </D.THeadCell>
                ))}
              </D.THeadRow>
            </D.THead>
            <D.TBody>
              {({ item }) => {
                const r = item as Product;
                return (
                  <D.Row key={r.id}>
                    {cols.map((c) => (
                      <D.Cell key={c.field} frozen={frozen && c.field === 'id'}>
                        {display(r, c.field)}
                      </D.Cell>
                    ))}
                  </D.Row>
                );
              }}
            </D.TBody>
          </D.Table>
          {resize && <D.ColumnResizeIndicator />}
        </D.TableContainer>
        {pagination && (
          <D.Pagination>
            {({ page, pageCount, canPrev, canNext, onPageChange }: DataTablePaginationExposes) => (
              <div className="toolbar">
                <Action disabled={!canPrev} onClick={(event) => onPageChange(event, page - 1)}>
                  이전
                </Action>
                <span>
                  {pageCount ? page + 1 : 0} / {pageCount} 페이지
                </span>
                <Action disabled={!canNext} onClick={(event) => onPageChange(event, page + 1)}>
                  다음
                </Action>
              </div>
            )}
          </D.Pagination>
        )}
      </D.Root>
    </>
  );
}
const defaults: Options & TableActions = {
  size: 'normal',
  showGridlines: false,
  stripedRows: false,
  sortable: false,
  pagination: true,
  scrollable: false,
  frozen: false,
  resize: false,
  selection: false,
  search: false,
  onSearch: fn(),
  onSort: fn(),
  onPage: fn(),
  onSelect: fn(),
  onResize: fn(),
  onCellSave: fn(),
  onCellCancel: fn(),
  onAddRow: fn(),
  onDeleteRows: fn(),
  onStockChange: fn(),
};
const meta = {
  title: 'Data/DataTable',
  component: CatalogTable,
  args: defaults,
  argTypes: { size: { control: 'inline-radio', options: ['small', 'normal', 'large'] } },
  parameters: {
    docs: {
      description: {
        component:
          'PrimeReact v11 Styled DataTable의 검색, 편집, 페이지 이동을 체험합니다. Controls에서 옵션을 변경하고 Actions, Interactions, Accessibility 패널에서 동작을 확인할 수 있습니다.',
      },
    },
  },
} satisfies Meta<typeof CatalogTable>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = { args: { pagination: false } };
export const CompactGrid: Story = { args: { size: 'small', showGridlines: true, stripedRows: true } };
export const SortingFiltering: Story = {
  args: { sortable: true, search: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('단가', { exact: true }));
    await expect(args.onSort).toHaveBeenLastCalledWith('price', 1);
    await userEvent.type(canvas.getByRole('textbox', { name: '전체 검색' }), '헤드셋');
    await expect(canvas.getByRole('gridcell', { name: '헤드셋 06' })).toBeVisible();
    await expect(canvas.queryByRole('gridcell', { name: '모니터 01' })).not.toBeInTheDocument();
    await expect(args.onSearch).toHaveBeenLastCalledWith('헤드셋');
  },
};
export const Pagination: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '다음' }));
    await expect(canvas.getByRole('gridcell', { name: '노트북 09' })).toBeVisible();
    await expect(args.onPage).toHaveBeenLastCalledWith(2);
  },
};
export const MultipleSelection: Story = { args: { selection: true, showGridlines: true } };
export const ScrollAndFrozen: Story = {
  args: { pagination: false, scrollable: true, frozen: true, showGridlines: true },
};
export const ColumnResize: Story = { args: { resize: true, showGridlines: true } };

function EditableTable({
  size,
  showGridlines,
  stripedRows,
  onCellSave,
  onCellCancel,
}: Appearance & TableActions) {
  const [rows, setRows] = useState(products.slice(0, 6));
  const draft = useRef<{ id: number; field: 'name' | 'price' | 'stock'; value: string } | null>(null);
  const [notice, setNotice] = useState('');
  const commit = () => {
    const d = draft.current;
    draft.current = null;
    if (!d) return;
    const value = d.field === 'name' ? d.value.trim() : Number(d.value);
    if (d.field === 'name' ? !value : !d.value.trim() || !Number.isFinite(value) || Number(value) < 0) {
      setNotice('빈 값 또는 음수는 저장할 수 없습니다.');
      return;
    }
    setRows((old) => old.map((r) => (r.id === d.id ? { ...r, [d.field]: value } : r)));
    onCellSave?.({ id: d.id, field: d.field, value });
    setNotice('셀 수정 완료');
  };
  return (
    <>
      <Intro title="Cell editing">
        상품명, 단가, 재고 셀을 눌러 편집하세요. Tab으로 이동, Escape로 취소합니다.
      </Intro>
      <D.Root
        data={rows}
        dataKey="id"
        editMode="cell"
        showGridlines={showGridlines}
        stripedRows={stripedRows}
        size={size === 'normal' ? undefined : size}
        onCellEditInit={() => {
          draft.current = null;
          setNotice('');
        }}
        onCellEditComplete={commit}
        onCellEditCancel={() => {
          draft.current = null;
          setNotice('편집 취소');
          onCellCancel?.();
        }}
      >
        <D.TableContainer>
          <D.Table role="grid" aria-label="상품 셀 편집">
            <D.THead>
              <D.THeadRow>
                {cols.map((c) => (
                  <D.THeadCell key={c.field}>{c.label}</D.THeadCell>
                ))}
              </D.THeadRow>
            </D.THead>
            <D.TBody>
              {({ item, index }) => {
                const r = item as Product;
                return (
                  <D.Row key={r.id}>
                    {cols.map((c) => {
                      const field = c.field;
                      return (
                        <D.Cell key={field}>
                          {field === 'name' || field === 'price' || field === 'stock' ? (
                            <D.CellEditor field={field} rowIndex={index} rowData={r}>
                              <D.CellEditorDisplay>{display(r, field)}</D.CellEditorDisplay>
                              <D.CellEditorContent>
                                <input
                                  className="field"
                                  aria-label={c.label}
                                  type={field === 'name' ? 'text' : 'number'}
                                  min={field === 'name' ? undefined : 0}
                                  defaultValue={r[field]}
                                  onChange={(e) => {
                                    draft.current = { id: r.id, field, value: e.target.value };
                                  }}
                                />
                              </D.CellEditorContent>
                            </D.CellEditor>
                          ) : (
                            display(r, field)
                          )}
                        </D.Cell>
                      );
                    })}
                  </D.Row>
                );
              }}
            </D.TBody>
          </D.Table>
        </D.TableContainer>
      </D.Root>
      <div role="status" className="toolbar">
        {notice}
      </div>
      <Action
        onClick={() => {
          setRows(products.slice(0, 6));
          draft.current = null;
          setNotice('초기화 완료');
        }}
      >
        초기화
      </Action>
    </>
  );
}
export const CellEditing: Story = {
  args: { size: 'small', showGridlines: true },
  render: (args) => <EditableTable {...args} />,
  parameters: { controls: { include: ['size', 'showGridlines', 'stripedRows'] } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('모니터 01', { exact: true }));
    const input = await canvas.findByRole('textbox', { name: '상품명' });
    await userEvent.clear(input);
    await userEvent.keyboard('편집된 상품');
    await userEvent.keyboard('{Enter}');
    await expect(await canvas.findByText('편집된 상품', { exact: true })).toBeVisible();
    await expect(args.onCellSave).toHaveBeenLastCalledWith({
      id: 1,
      field: 'name',
      value: '편집된 상품',
    });
  },
};

function GroupedInventoryTable({
  size,
  showGridlines,
  stripedRows,
  onAddRow,
  onDeleteRows,
  onStockChange,
}: Appearance & TableActions) {
  const [rows, setRows] = useState(() => products.slice(0, 5));
  const [selected, setSelected] = useState<number[]>([]);
  const nextId = useRef(50);
  const inventoryTotal = rows.reduce((total, row) => total + row.stock * row.price, 0);

  function addProduct() {
    const id = nextId.current++;
    const product = { id, name: '새 상품', category: '미분류', price: 0, stock: 0, status: '준비중' };
    setRows((previous) => [...previous, product]);
    onAddRow?.(product);
  }

  function setStock(id: number, stock: number) {
    setRows((previous) => previous.map((row) => (row.id === id ? { ...row, stock } : row)));
    onStockChange?.(id, stock);
  }

  return (
    <>
      <Intro title="Grouped inventory">
        상품 정보와 재고를 다중 헤더로 구분합니다. 행 추가·삭제와 재고 변경을 해보세요.
      </Intro>
      <div className="toolbar">
        <Action primary onClick={addProduct}>
          행 추가
        </Action>
        <Action
          disabled={!selected.length}
          onClick={() => {
            setRows((previous) => previous.filter(({ id }) => !selected.includes(id)));
            setSelected([]);
            onDeleteRows?.(selected);
          }}
        >
          선택 삭제 ({selected.length})
        </Action>
      </div>
      <D.Root
        data={rows}
        dataKey="id"
        showGridlines={showGridlines}
        stripedRows={stripedRows}
        size={size === 'normal' ? undefined : size}
      >
        <D.TableContainer>
          <D.Table role="grid" aria-label="재고 관리" style={{ minWidth: 620 }}>
            <D.THead>
              <D.THeadRow>
                <D.THeadCell rowSpan={2}>
                  <input
                    type="checkbox"
                    aria-label="전체 선택"
                    checked={rows.length > 0 && selected.length === rows.length}
                    onChange={(event) =>
                      setSelected(event.target.checked ? rows.map(({ id }) => id) : [])
                    }
                  />
                </D.THeadCell>
                <D.THeadCell colSpan={2}>상품 정보</D.THeadCell>
                <D.THeadCell colSpan={2}>재고</D.THeadCell>
              </D.THeadRow>
              <D.THeadRow>
                <D.THeadCell>상품명</D.THeadCell>
                <D.THeadCell>분류</D.THeadCell>
                <D.THeadCell>단가</D.THeadCell>
                <D.THeadCell>수량</D.THeadCell>
              </D.THeadRow>
            </D.THead>
            <D.TBody>
              {({ item }) => {
                const row = item as Product;
                return (
                  <D.Row key={row.id}>
                    <D.Cell>
                      <input
                        type="checkbox"
                        aria-label={row.id + '번 선택'}
                        checked={selected.includes(row.id)}
                        onChange={(event) =>
                          setSelected((previous) =>
                            event.target.checked
                              ? [...previous, row.id]
                              : previous.filter((id) => id !== row.id),
                          )
                        }
                      />
                    </D.Cell>
                    <D.Cell>{row.name}</D.Cell>
                    <D.Cell>{row.category}</D.Cell>
                    <D.Cell>{won(row.price)}</D.Cell>
                    <D.Cell>
                      <input
                        className="field num"
                        type="number"
                        aria-label={row.id + '번 수량'}
                        min={0}
                        step={1}
                        value={row.stock}
                        onChange={(event) => {
                          const value = event.target.valueAsNumber;
                          if (Number.isInteger(value) && value >= 0) setStock(row.id, value);
                        }}
                      />
                    </D.Cell>
                  </D.Row>
                );
              }}
            </D.TBody>
          </D.Table>
        </D.TableContainer>
      </D.Root>
      {!rows.length && <p className="hint">재고가 없습니다. 행 추가 버튼으로 상품을 추가하세요.</p>}
      <p className="total" aria-live="polite">
        재고 금액 합계 {won(inventoryTotal)}
      </p>
    </>
  );
}

export const GroupedInventory: Story = {
  args: { size: 'small', showGridlines: true },
  render: (args) => <GroupedInventoryTable {...args} />,
  parameters: { controls: { include: ['size', 'showGridlines', 'stripedRows'] } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '행 추가' }));
    await expect(canvas.getByRole('gridcell', { name: '새 상품' })).toBeVisible();
    await expect(args.onAddRow).toHaveBeenLastCalledWith(expect.objectContaining({ id: 50 }));
    await userEvent.click(canvas.getByRole('checkbox', { name: '50번 선택' }));
    await userEvent.click(canvas.getByRole('button', { name: '선택 삭제 (1)' }));
    await expect(canvas.queryByRole('gridcell', { name: '새 상품' })).not.toBeInTheDocument();
    await expect(args.onDeleteRows).toHaveBeenLastCalledWith([50]);
  },
};
