export default function SkeletonCard() {
    return (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 animate-pulse">
            <div className="flex justify-between mb-6">
                <div className="flex gap-3">
                    <div className="h-6 w-32 bg-gray-200 rounded-md" />
                    <div className="h-6 w-24 bg-gray-200 rounded-md" />
                    <div className="h-6 w-20 bg-gray-200 rounded-md" />
                </div>
                <div className="h-8 w-28 bg-gray-200 rounded-full" />
            </div>
            <div className="grid grid-cols-4 gap-4 mb-6">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-10 bg-gray-200 rounded-md" />
                ))}
            </div>
            <div className="flex justify-between pt-4">
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="flex flex-col items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-200" />
                        <div className="h-3 w-14 bg-gray-200 rounded" />
                    </div>
                ))}
            </div>
        </div>
    );
}
