import React from 'react'

export const OverviewSection = ({ Course }) => {
  // hitung total lecture dari sub_chapters
  const totalLectures = Course.chapters?.reduce(
    (acc, chapter) => acc + (chapter.sub_chapters?.length || 0),
    0,
  )

  return (
    <div>
      <div className="mb-4 text-2xl font-bold">{Course.title}</div>
      {/* Title */}
      <div className="flex flex-wrap items-center gap-8 mb-2 text-base">
        <span className="flex items-center gap-1 text-lg font-bold text-yellow-700">
          <span>★</span> {Course.rating}
        </span>
        <span>{Course.reviews?.length || 0} ratings</span>
        {/* <span>{Course.students} Students</span> */}{' '}
        {/* ❌ Tidak ada di data */}
        {/* <span>{Course.duration} Total</span> */}{' '}
        {/* ❌ Tidak ada di data */}
      </div>
      {/* <div className="mb-4 text-xs text-gray-400">
        Last updated {Course.lastUpdated}
      </div> */}{' '}
      {/* ❌ Tidak ada di data */}
      <div className="mb-6">
        <span className="inline-block px-2 py-1 mr-2 text-xs text-gray-600 bg-gray-100 rounded">
          English
        </span>
        <span className="inline-block px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded">
          English [Auto]
        </span>
      </div>
      {/* Schedule learning time box */}
      <div className="flex flex-col gap-4 p-5 mb-6 bg-white border rounded-lg md:flex-row md:items-center">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1 font-semibold">
            <span className="inline-block text-2xl">⏲️</span> Schedule learning
            time
          </div>
          <div className="text-sm text-gray-600">
            Learning a little each day adds up. Research shows that students who
            make learning a habit are more likely to reach their goals. Set time
            aside to learn and get reminders using your learning scheduler.
          </div>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 font-semibold text-white bg-pink-600 rounded">
            Get started
          </button>
          <button className="px-4 py-2 font-semibold text-gray-700 border border-gray-300 rounded">
            Dismiss
          </button>
        </div>
      </div>
      {/* By the numbers & Features */}
      <div className="flex flex-wrap gap-8 mb-6 text-sm">
        <div>
          <div className="mb-1 font-semibold">By the numbers</div>
          <div>Skill level: All Levels</div>
          {/* <div>Students: {Course.students}</div> */}{' '}
          {/* ❌ Tidak ada di data */}
          <div>Languages: English</div>
          <div>Captions: Yes</div>
        </div>
        <div>
          <div className="mb-1 font-semibold">Lectures: {totalLectures}</div>
          {/* <div>Video: {Course.duration}</div> */}{' '}
          {/* ❌ Tidak ada di data */}
          <div>Video: {totalLectures * 5} minutes (estimasi)</div>
        </div>
        <div>
          <div className="mb-1 font-semibold">Features</div>
          <div>
            Available on{' '}
            <a href="#" className="text-pink-600 underline">
              iOS
            </a>{' '}
            and{' '}
            <a href="#" className="text-pink-600 underline">
              Android
            </a>
          </div>
        </div>
      </div>
      {/* Description */}
      <div>
        <div className="mb-1 font-semibold">Description</div>
        <div className="text-gray-700 whitespace-pre-line">
          {Course.description}
        </div>
      </div>
    </div>
  )
}
