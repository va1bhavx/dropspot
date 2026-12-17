"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

export interface TabItem<Value extends string = string> {
  value: Value
  label: string
  icon?: IconSvgElement
  content: React.ReactNode
}

interface TabViewProps<Value extends string> {
  label: string
  tabs: TabItem<Value>[]
  value: Value
  onValueChange: (value: Value) => void
}

/** Renders a full-width set of tabs from a list. */
export default function TabView<Value extends string>({
  label,
  tabs,
  value,
  onValueChange,
}: TabViewProps<Value>) {
  return (
    <Tabs value={value} onValueChange={onValueChange} className="gap-4">
      <TabsList aria-label={label} className="h-10! w-full">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.icon && <HugeiconsIcon icon={tab.icon} aria-hidden="true" />}
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}
