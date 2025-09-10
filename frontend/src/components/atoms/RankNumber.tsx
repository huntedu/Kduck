// src/components/atoms/RankNumber.tsx

export function RankNumber({ value }: { value : number }) {
    return (
        <div className="text-2xl font-extrabold text-gray-900 text-center">{value}</div>
    )
}