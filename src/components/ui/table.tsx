"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface TableProps extends React.HTMLAttributes<HTMLDivElement> {}
const Table = React.forwardRef<HTMLDivElement, TableProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto", className)} {...props} />
))
Table.displayName = "Table"

interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {}
const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("bg-dark-surface-container-low border-b border-dark-outline-variant", className)} {...props} />
))
TableHeader.displayName = "TableHeader"

interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {}
const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("divide-y divide-dark-outline-variant", className)} {...props} />
))
TableBody.displayName = "TableBody"

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {}
const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(({ className, ...props }, ref) => (
  <tr ref={ref} className={cn("hover:bg-dark-surface-container-low transition-colors duration-state-change", className)} {...props} />
))
TableRow.displayName = "TableRow"

interface TableHeadProps extends React.HTMLAttributes<HTMLTableCellElement> {}
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(({ className, ...props }, ref) => (
  <th ref={ref} className={cn("px-4 py-3 font-body text-label-md text-dark-on-surface-variant", className)} {...props} />
))
TableHead.displayName = "TableHead"

interface TableCellProps extends React.HTMLAttributes<HTMLTableCellElement> {}
const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(({ className, ...props }, ref) => (
  <td ref={ref} className={cn("px-4 py-3", className)} {...props} />
))
TableCell.displayName = "TableCell"

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell }
