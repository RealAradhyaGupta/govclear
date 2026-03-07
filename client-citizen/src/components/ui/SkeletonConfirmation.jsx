export default function SkeletonConfirmation() {
    return (
        <div className="max-w-2xl mx-auto animate-pulse">
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-10">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-full bg-gray-200 mb-4" />
                    <div className="h-8 w-64 bg-gray-200 rounded mb-3" />
                    <div className="h-4 w-48 bg-gray-200 rounded" />
                </div>
                <div className="bg-gray-50 rounded-xl p-6 mb-6">
                    <div className="h-12 w-48 bg-gray-200 rounded-lg mx-auto mb-2" />
                    <div className="h-4 w-32 bg-gray-200 rounded mx-auto" />
                </div>
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex justify-between py-3 border-b border-[#E2E8F0]">
                        <div className="h-4 w-24 bg-gray-200 rounded" />
                        <div className="h-4 w-32 bg-gray-200 rounded" />
                    </div>
                ))}
                <div className="flex gap-3 mt-8">
                    <div className="h-12 flex-1 bg-gray-200 rounded-lg" />
                    <div className="h-12 flex-1 bg-gray-200 rounded-lg" />
                </div>
            </div>
        </div>
    );
}
