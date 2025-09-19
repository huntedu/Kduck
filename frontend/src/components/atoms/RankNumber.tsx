// src/components/atoms/RankNumber.tsx

export function RankNumber({ value }: { value : number }) {
    return (
        <div className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 text-center">{value}</div>
    )
}