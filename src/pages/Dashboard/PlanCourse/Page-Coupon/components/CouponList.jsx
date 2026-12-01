import React from 'react';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';

const CouponList = ({
	coupons,
	loading,
	isCouponActive,
	formatCurrency,
	formatDate,
	onEdit,
	onDelete,
	onShowForm,
	onToggleStatus,
	courseInfo,
}) => {
	return (
		<div className="bg-white rounded-md shadow-sm border border-gray-200 p-6">
			<div className="mb-6">
				<h3 className="text-xl font-semibold text-gray-900">
					Kupon {courseInfo?.title || 'Kursus Ini'}
				</h3>
				<p className="text-sm text-gray-600">
					Kelola kode diskon untuk {courseInfo?.title || 'kursus ini'}
				</p>
			</div>

			{loading ? (
				<div className="space-y-4 animate-pulse">
					{/* Header Skeleton */}
					<div className="flex items-center justify-between mb-3 sm:mb-4">
						<div className="flex items-center gap-3">
							<div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-md"></div>
							<div className="space-y-2">
								<div className="h-5 w-32 bg-gray-200 rounded"></div>
								<div className="h-3 w-48 bg-gray-200 rounded"></div>
							</div>
						</div>
					</div>

					{/* Coupons Skeleton */}
					<div className="space-y-3 sm:space-y-4">
						{[...Array(3)].map((_, i) => (
							<div key={i} className="bg-gray-50 rounded-md p-3 sm:p-4 border border-gray-200">
								<div className="flex items-center justify-between">
									<div className="flex-1">
										<div className="flex items-center gap-2 sm:gap-3 mb-2">
											<div className="h-6 w-20 bg-gray-200 rounded border"></div>
											<div className="h-5 w-16 bg-gray-200 rounded-full"></div>
										</div>
										<div className="h-5 w-40 bg-gray-200 rounded mb-1"></div>
										<div className="h-3 w-64 bg-gray-200 rounded mb-2"></div>
										<div className="flex flex-wrap items-center gap-2 sm:gap-4">
											<div className="h-3 w-16 bg-gray-200 rounded"></div>
											<div className="h-3 w-3 bg-gray-200 rounded-full"></div>
											<div className="h-3 w-12 bg-gray-200 rounded"></div>
											<div className="h-3 w-3 bg-gray-200 rounded-full"></div>
											<div className="h-3 w-20 bg-gray-200 rounded"></div>
											<div className="h-3 w-3 bg-gray-200 rounded-full"></div>
											<div className="h-3 w-24 bg-gray-200 rounded"></div>
										</div>
									</div>
									<div className="flex items-center gap-1 sm:gap-2 ml-2 sm:ml-4">
										<div className="w-6 h-6 bg-gray-200 rounded-md"></div>
										<div className="w-6 h-6 bg-gray-200 rounded-md"></div>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			) : coupons.length === 0 ? (
				<div className="text-center py-12">
					<h4 className="text-lg font-semibold text-gray-900 mb-2">
						Belum ada kupon
					</h4>
					<p className="text-sm text-gray-500 mb-4">
						Buat kupon pertama untuk membantu siswa mengakses kursus
					</p>
					<button
						onClick={onShowForm}
						className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-6 py-3 rounded-md transition-colors duration-200 flex items-center gap-2 mx-auto text-sm"
					>
						<FiPlus className="w-4 h-4" />
						Buat Kupon
					</button>
				</div>
			) : (
				<div className="space-y-4">
					{coupons.map((coupon) => (
						<div
							key={coupon.id}
							className="bg-gray-50 rounded-md p-4 border border-gray-200"
						>
							<div className="flex items-center justify-between">
								<div className="flex-1">
									<div className="flex items-center gap-3 mb-3">
										<span className="font-mono text-sm font-bold text-pink-600 bg-white px-3 py-1 rounded border">
											{coupon.code}
										</span>
										<span
											className={`px-3 py-1 rounded-full text-xs font-medium ${
												isCouponActive(coupon)
													? 'bg-green-100 text-green-800'
													: 'bg-red-100 text-red-800'
											}`}
										>
											{isCouponActive(coupon) ? 'Aktif' : 'Tidak Aktif'}
										</span>
									</div>
									<h4 className="font-semibold text-gray-900 mb-1 text-sm">
										{coupon.name}
									</h4>
									<p className="text-gray-600 text-sm mb-3">
										{coupon.description}
									</p>
									<div className="flex items-center gap-4 text-sm text-gray-500">
										<span className="font-semibold text-pink-600">
											{coupon.type === 'percentage'
												? `${coupon.discount_value}% off`
												: `Rp ${formatCurrency(coupon.discount_value)} off`}
										</span>
										<span>Max: {coupon.max_usage || '∞'}</span>
										<span>Mulai: {formatDate(coupon.start_date)}</span>
										<span>Berakhir: {formatDate(coupon.end_date)}</span>
									</div>
								</div>
								<div className="flex items-center gap-2 ml-4">
									<button
										onClick={() => onToggleStatus(coupon)}
										className={`p-2 rounded-md transition-colors ${
											coupon.is_active === '1'
												? 'text-orange-600 hover:bg-orange-100'
												: 'text-green-600 hover:bg-green-100'
										}`}
										title={
											coupon.is_active === '1'
												? 'Nonaktifkan kupon'
												: 'Aktifkan kupon'
										}
									>
										<div
											className={`w-4 h-4 rounded-full ${
												coupon.is_active === '1'
													? 'bg-orange-500'
													: 'bg-green-500'
											}`}
										></div>
									</button>
									<button
										onClick={() => onEdit(coupon)}
										className="p-2 text-blue-600 hover:bg-blue-100 rounded-md transition-colors"
										title="Edit kupon"
									>
										<FiEdit className="w-4 h-4" />
									</button>
									<button
										onClick={() => onDelete(coupon.id)}
										className="p-2 text-red-600 hover:bg-red-100 rounded-md transition-colors"
										title="Hapus kupon"
									>
										<FiTrash2 className="w-4 h-4" />
									</button>
								</div>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default CouponList;
